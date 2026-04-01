import { useState, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { X, Film, Loader, Check, AlertCircle } from 'lucide-react';
import VideoFrameSelector from './VideoFrameSelector';

interface VideoUploadEvidenceCoreProps {
  userId: string;
  taskId: string;
  contractId: string;
  milestoneId: string;
  userEmail: string | null;
  onUploadStart?: () => void;
  onUploadComplete?: (data: {
    evidenceId: string;
    playbackId: string;
    assetId: string;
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

export default function VideoUploadEvidenceCore({
  userId,
  taskId,
  contractId,
  milestoneId,
  userEmail,
  onUploadStart,
  onUploadComplete,
  onError,
}: VideoUploadEvidenceCoreProps) {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [state, setState] = useState<UploadState>({
    isUploading: false,
    isProcessing: false,
    progress: 0,
    error: null,
  });
  const [evidenceTitle, setEvidenceTitle] = useState('');
  const [evidenceDescription, setEvidenceDescription] = useState('');
  const [evidenceCategory, setEvidenceCategory] = useState('process');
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

  // CORE PIPELINE: File → B2 → Mux → task_evidence → Ready
  const uploadVideo = async (file: File) => {
    if (!file || !evidenceTitle.trim()) {
      setState(prev => ({ ...prev, error: 'Title is required' }));
      return;
    }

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

      setState(prev => ({
        ...prev,
        progress: 75,
      }));

      // Step 4: Poll for ready status
      const playbackId = await pollVideoStatus(assetId, userId);

      // Step 5: Create custom thumbnail if selected, otherwise use Mux default
      let thumbnailUrl = `https://image.mux.com/${playbackId}/thumbnail.jpg`;
      if (selectedFrameDataUrl) {
        thumbnailUrl = await uploadCustomThumbnail(selectedFrameDataUrl);
      }

      // Step 6: Insert into task_evidence table
      const { data: evidenceData, error: evidenceError } = await supabase
        .from('task_evidence')
        .insert({
          milestone_task_id: taskId,
          contract_id: contractId,
          milestone_id: milestoneId,
          file_url: `https://stream.mux.com/${playbackId}.m3u8`,
          file_name: file.name,
          file_type: 'video',
          file_size: file.size,
          evidence_title: evidenceTitle.trim(),
          evidence_description: evidenceDescription.trim() || null,
          evidence_category: evidenceCategory,
          uploaded_by_email: userEmail,
          uploaded_by_user_id: userId,
          thumbnail_url: thumbnailUrl,
          metadata: {
            mux_playback_id: playbackId,
            mux_asset_id: assetId,
            b2_url: b2Url,
          },
        })
        .select()
        .single();

      if (evidenceError) {
        throw new Error(evidenceError.message || 'Failed to save evidence');
      }

      setState(prev => ({
        ...prev,
        isProcessing: false,
        progress: 100,
      }));

      // Return all necessary data
      onUploadComplete?.({
        evidenceId: evidenceData.id,
        playbackId,
        assetId,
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
    const maxAttempts = 120;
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

  const uploadCustomThumbnail = async (frameDataUrl: string): Promise<string> => {
    try {
      const response = await fetch(frameDataUrl);
      const blob = await response.blob();

      const timestamp = Date.now();
      const filename = `evidence-thumbnails/${taskId}/${timestamp}-thumbnail.jpg`;

      const { data, error } = await supabase.storage
        .from('task_evidence')
        .upload(filename, blob, {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from('task_evidence')
        .getPublicUrl(filename);

      return publicUrlData.publicUrl;
    } catch (err) {
      console.warn('Failed to upload custom thumbnail, using Mux default:', err);
      return `https://image.mux.com/placeholder/thumbnail.jpg`;
    }
  };

  return (
    <div className="space-y-5">
      {/* Form Fields */}
      {state.progress === 0 && (
        <>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Evidence Title *
            </label>
            <input
              type="text"
              value={evidenceTitle}
              onChange={(e) => setEvidenceTitle(e.target.value)}
              disabled={state.isUploading || state.isProcessing}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition disabled:bg-slate-50 disabled:text-slate-500"
              placeholder="e.g., Site Progress Video"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>
            <textarea
              value={evidenceDescription}
              onChange={(e) => setEvidenceDescription(e.target.value)}
              disabled={state.isUploading || state.isProcessing}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition resize-none disabled:bg-slate-50 disabled:text-slate-500"
              placeholder="Tell us about this evidence..."
              rows={2}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Category
            </label>
            <select
              value={evidenceCategory}
              onChange={(e) => setEvidenceCategory(e.target.value)}
              disabled={state.isUploading || state.isProcessing}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition disabled:bg-slate-50 disabled:text-slate-500"
            >
              <option value="process">Process</option>
              <option value="progress">Progress</option>
              <option value="completion">Completion</option>
              <option value="quality">Quality Check</option>
              <option value="inspection">Inspection</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* File Selection */}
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

            {videoFile && !state.isProcessing && (
              <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-3">
                <Film className="w-5 h-5 text-purple-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{videoFile.name}</p>
                  <p className="text-xs text-slate-500">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
            )}
          </div>

          {/* Frame Selector */}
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

          {/* Error Display */}
          {state.error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{state.error}</p>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={() => uploadVideo(videoFile!)}
            disabled={!videoFile || !evidenceTitle.trim() || state.isUploading || state.isProcessing}
            className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
          >
            <Film className="w-4 h-4" />
            Upload Evidence Video
          </button>
        </>
      )}

      {/* Progress State */}
      {state.progress > 0 && state.progress < 100 && (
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

      {/* Success State */}
      {state.progress === 100 && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-green-900">Upload Complete</p>
            <p className="text-sm text-green-700 mt-1">Video evidence has been successfully uploaded and processed.</p>
          </div>
        </div>
      )}
    </div>
  );
}
