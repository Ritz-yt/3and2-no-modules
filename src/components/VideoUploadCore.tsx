import { useState, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { Upload, X, Film, Loader, AlertCircle } from 'lucide-react';
import VideoFrameSelector from './VideoFrameSelector';

interface VideoUploadCoreProps {
  userId: string;
  onUploadStart?: () => void;
  onUploadComplete?: (data: {
    playbackId: string;
    assetId: string;
    uploadId: string | null;
    b2Url: string;
    videoFile: File;
  }) => void;
  onError?: (error: string) => void;
}

interface UploadState {
  isUploading: boolean;
  isProcessing: boolean;
  progress: number;
  error: string | null;
}

export default function VideoUploadCore({
  userId,
  onUploadStart,
  onUploadComplete,
  onError,
}: VideoUploadCoreProps) {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [state, setState] = useState<UploadState>({
    isUploading: false,
    isProcessing: false,
    progress: 0,
    error: null,
  });
  const [selectedFrameDataUrl, setSelectedFrameDataUrl] = useState<string | null>(null);
  const [selectedFrameTimestamp, setSelectedFrameTimestamp] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];

  const isValidVideoFile = (file: File): boolean => {
    return ALLOWED_VIDEO_TYPES.includes(file.type) && file.size <= 500 * 1024 * 1024;
  };

  const handleFileSelect = (file: File | null) => {
    if (!file) return;

    if (!isValidVideoFile(file)) {
      if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
        setState(prev => ({ ...prev, error: 'Video type not supported. Please upload MP4, WebM, MOV, or AVI.' }));
      } else {
        setState(prev => ({ ...prev, error: 'Video must be smaller than 500MB' }));
      }
      return;
    }

    setVideoFile(file);
    setState(prev => ({ ...prev, error: null }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  // CORE PIPELINE: File → B2 → Mux → Ready
  const uploadVideo = async (file: File) => {
    if (!file) return;

    setState({ isUploading: true, isProcessing: false, progress: 0, error: null });
    onUploadStart?.();

    try {
      // Step 1: Generate unique filename
      const timestamp = Date.now();
      const filename = `uploads/${userId}/${timestamp}-${file.name}`;
      const contentType = file.type || 'video/mp4';

      // Step 2: Upload file to B2 via Edge Function
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('filename', filename);
      uploadFormData.append('contentType', contentType);

      const { data: uploadData, error: uploadError } = await supabase.functions.invoke(
        'upload-to-b2',
        { body: uploadFormData }
      );

      if (uploadError || !uploadData?.publicUrl) {
        throw new Error(uploadError?.message || 'Failed to upload file to B2');
      }

      const b2Url = uploadData.publicUrl;

      setState(prev => ({
        ...prev,
        isUploading: false,
        isProcessing: true,
        progress: 50,
      }));

      // Step 3: Process with Mux (creates asset and stores metadata)
      const { data: muxData, error: muxError } = await supabase.functions.invoke(
        'process-new-video',
        { body: { filename, userId } }
      );

      if (muxError || !muxData?.data?.id) {
        throw new Error(muxError?.message || 'Failed to process video with Mux');
      }

      const assetId = muxData.data.id;

      // Get the upload record ID that was created by process-new-video
      const { data: uploadRecords, error: fetchError } = await supabase
        .from('video_uploads')
        .select('id')
        .eq('asset_id', assetId)
        .eq('user_id', userId);

      if (fetchError) {
        console.error('Failed to fetch upload record:', fetchError);
      }

      const uploadId = uploadRecords && uploadRecords.length > 0 ? uploadRecords[0].id : null;

      setState(prev => ({
        ...prev,
        progress: 75,
      }));

      // Step 4: Poll for ready status
      const playbackId = await pollVideoStatus(assetId, userId);

      setState(prev => ({
        ...prev,
        isProcessing: false,
        progress: 100,
      }));

      // Return all necessary data for parent component to save to DB
      onUploadComplete?.({
        playbackId,
        assetId,
        uploadId,
        b2Url,
        videoFile: file,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during upload';
      setState(prev => ({
        ...prev,
        isUploading: false,
        isProcessing: false,
        error: errorMessage,
      }));
      onError?.(errorMessage);
    }
  };

  const pollVideoStatus = async (assetId: string, userId: string): Promise<string> => {
    const maxAttempts = 120; // 10 minutes with 5-second intervals
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const { data: uploadRecords, error } = await supabase
          .from('video_uploads')
          .select('status, playback_id')
          .eq('asset_id', assetId)
          .eq('user_id', userId);

        if (error) {
          throw error;
        }

        const data = uploadRecords && uploadRecords.length > 0 ? uploadRecords[0] : null;

        if (!data) {
          if (attempts > 2) {
            throw new Error('Upload record not found after multiple attempts');
          }
        } else if (data.status === 'ready' && data.playback_id) {
          return data.playback_id;
        } else if (data.status === 'failed') {
          throw new Error('Video processing failed');
        }

        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Polling error';
        setState(prev => ({
          ...prev,
          isProcessing: false,
          error: errorMessage,
        }));
        throw error;
      }
    }

    throw new Error('Video processing timeout');
  };

  return (
    <div className="space-y-5">
      {/* File Selection */}
      {state.progress === 0 && (
        <>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Video File *
            </label>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleInputChange}
              accept="video/*"
              className="hidden"
              disabled={state.isUploading || state.isProcessing}
            />
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`w-full px-4 py-8 border-2 border-dashed rounded-lg transition flex flex-col items-center justify-center gap-2 ${
                state.isUploading || state.isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              } ${
                dragActive
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-slate-300 hover:border-purple-500 hover:bg-purple-50'
              }`}
              onClick={() => !state.isUploading && !state.isProcessing && fileInputRef.current?.click()}
            >
              {state.isUploading || state.isProcessing ? (
                <>
                  <Loader className="w-6 h-6 text-purple-600 animate-spin" />
                  <span className="font-medium text-slate-600">
                    {state.isUploading ? 'Uploading...' : 'Processing video...'}
                  </span>
                  <span className="text-sm text-slate-500">{Math.round(state.progress)}%</span>
                </>
              ) : (
                <>
                  <Film className="w-6 h-6 text-slate-600" />
                  <span className="font-medium text-slate-600">
                    {dragActive ? 'Drop your video here' : 'Click to upload or drag video'}
                  </span>
                  <span className="text-sm text-slate-500">MP4, WebM, MOV (max 500MB)</span>
                </>
              )}
            </div>

            {videoFile && !state.isProcessing && state.progress === 0 && (
              <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-3">
                <Film className="w-5 h-5 text-purple-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{videoFile.name}</p>
                  <p className="text-xs text-slate-500">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
            )}
          </div>

          {videoFile && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <VideoFrameSelector
                videoFile={videoFile}
                onFrameSelect={(frameDataUrl, timestamp) => {
                  setSelectedFrameDataUrl(frameDataUrl);
                  setSelectedFrameTimestamp(timestamp);
                }}
                selectedTimestamp={selectedFrameTimestamp ?? undefined}
              />
            </div>
          )}

          {(state.error) && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{state.error}</p>
            </div>
          )}

          <button
            onClick={() => uploadVideo(videoFile!)}
            disabled={!videoFile || state.isUploading || state.isProcessing}
            className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Upload & Process
          </button>
        </>
      )}

      {/* Progress State */}
      {state.progress > 0 && (
        <div className="space-y-4">
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className="bg-purple-600 h-2 rounded-full transition-all"
              style={{ width: `${state.progress}%` }}
            />
          </div>
          <p className="text-center text-slate-600">
            {state.isUploading ? 'Uploading to B2...' : 'Processing with Mux...'}
          </p>
        </div>
      )}

      {/* Hidden data for parent use */}
      {selectedFrameDataUrl && (
        <input type="hidden" value={selectedFrameDataUrl} />
      )}
    </div>
  );
}
