import React, { useState, useEffect } from 'react';
import { useVideoUpload } from '../hooks/useVideoUpload';
import { supabase } from '../lib/supabase';
import { Upload, AlertCircle, Film, Check, Loader } from 'lucide-react';
import VideoFrameSelector from './VideoFrameSelector';

interface VideoUploadEvidenceProps {
  taskId: string;
  milestoneId: string;
  contractId: string;
  userId: string;
  userEmail: string;
  evidenceTitle: string;
  evidenceDescription?: string;
  evidenceCategory?: string;
  onSuccess: () => void;
  onError: (error: string) => void;
}

export default function VideoUploadEvidence({
  taskId,
  milestoneId,
  contractId,
  userId,
  userEmail,
  evidenceTitle,
  evidenceDescription,
  evidenceCategory,
  onSuccess,
  onError,
}: VideoUploadEvidenceProps) {
  const [isSavingToDb, setIsSavingToDb] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [selectedFrameDataUrl, setSelectedFrameDataUrl] = useState<string | null>(null);
  const [selectedFrameTimestamp, setSelectedFrameTimestamp] = useState<number | null>(null);
  
  const { 
    isUploading, 
    isProcessing, 
    isReady, 
    progress, 
    error, 
    playbackId, 
    assetId, 
    uploadVideo,
    resetState 
  } = useVideoUpload();

  // Watch for when playback_id is ready, then save to task_evidence
  useEffect(() => {
    if (isReady && playbackId && assetId && !isSavingToDb) {
      saveEvidenceToDatabase();
    }
  }, [isReady, playbackId, assetId]);

  const uploadCustomThumbnail = async (frameDataUrl: string): Promise<string> => {
    try {
      // Convert data URL to blob
      const response = await fetch(frameDataUrl);
      const blob = await response.blob();

      // Create unique filename
      const timestamp = Date.now();
      // Changed to 'task-evidence' folder within the bucket
      const filename = `task-evidence/${userId}/${timestamp}-thumbnail.jpg`;

      // Upload to Supabase storage bucket 'media_page_content' (reusing existing bucket)
      const { error: uploadError } = await supabase.storage
        .from('media_page_content')
        .upload(filename, blob, {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('media_page_content')
        .getPublicUrl(filename);

      return publicUrlData.publicUrl;
    } catch (err) {
      throw new Error(`Failed to upload thumbnail: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const saveEvidenceToDatabase = async () => {
    if (!playbackId || !assetId) return;

    setIsSavingToDb(true);
    try {
      // Step 1: Handle thumbnail (custom or Mux default)
      let thumbnailUrl = `https://image.mux.com/${playbackId}/thumbnail.jpg`;
      if (selectedFrameDataUrl) {
        try {
          thumbnailUrl = await uploadCustomThumbnail(selectedFrameDataUrl);
        } catch (thumbErr) {
          console.warn('Custom thumbnail upload failed, falling back to Mux default:', thumbErr);
        }
      }

      // Step 2: Construct B2 URL (from video_uploads record)
      const { data: uploadRecords } = await supabase
        .from('video_uploads')
        .select('b2_url')
        .eq('asset_id', assetId)
        .single();

      // Step 3: Save to task_evidence table
      const { error: insertError } = await supabase.from('task_evidence').insert({
        milestone_task_id: taskId,
        contract_id: contractId,
        milestone_id: milestoneId,
        file_url: `https://stream.mux.com/${playbackId}.m3u8`,
        file_name: videoFile?.name || `video-${Date.now()}.mp4`,
        file_type: 'video',
        file_size: videoFile?.size || 0,
        evidence_title: evidenceTitle || 'Video Evidence',
        evidence_description: evidenceDescription || null,
        evidence_category: evidenceCategory || 'process',
        thumbnail_url: thumbnailUrl,
        uploaded_by_user_id: userId,
        uploaded_by_email: userEmail,
        metadata: {
          mux_playback_id: playbackId,
          mux_asset_id: assetId,
          b2_url: uploadRecords?.b2_url || null
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      if (insertError) throw insertError;

      resetState();
      setVideoFile(null);
      onSuccess();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save evidence';
      onError(errorMessage);
    } finally {
      setIsSavingToDb(false);
    }
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        onError('Please select a valid video file');
        return;
      }
      setVideoFile(file);
    }
  };

  const handleStartUpload = async () => {
    if (!videoFile) return;
    await uploadVideo(videoFile, userId);
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {!videoFile ? (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Select Video Evidence</label>
          <div className="relative">
            <input
              type="file"
              accept="video/*"
              onChange={handleVideoSelect}
              className="sr-only"
              id="video-evidence-input"
            />
            <label
              htmlFor="video-evidence-input"
              className="flex flex-col items-center justify-center w-full px-4 py-8 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
            >
              <Film className="w-8 h-8 text-slate-400 mb-2" />
              <span className="text-sm text-slate-600 font-medium">Click to select video</span>
              <span className="text-xs text-slate-400 mt-1">MP4, MOV, WebM (Max 500MB)</span>
            </label>
          </div>
        </div>
      ) : !isUploading && !isProcessing && !isReady ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-3">
              <Film className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-slate-700 truncate max-w-[200px]">{videoFile.name}</span>
            </div>
            <button 
              onClick={() => setVideoFile(null)}
              className="text-slate-400 hover:text-red-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <VideoFrameSelector 
            videoFile={videoFile}
            onFrameSelect={(dataUrl, time) => {
              setSelectedFrameDataUrl(dataUrl);
              setSelectedFrameTimestamp(time);
            }}
          />

          <button
            onClick={handleStartUpload}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-md flex items-center justify-center gap-2"
          >
            <Upload className="w-5 h-5" />
            Start Video Processing
          </button>
        </div>
      ) : (
        <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center text-center">
          <div className="w-16 h-16 mb-4 relative flex items-center justify-center">
             {(isUploading || isProcessing) ? (
               <Loader className="w-12 h-12 text-blue-600 animate-spin" />
             ) : (
               <div className="bg-green-100 p-3 rounded-full">
                 <Check className="w-8 h-8 text-green-600" />
               </div>
             )}
          </div>
          
          <h4 className="font-bold text-slate-900 mb-1">
            {isUploading ? 'Uploading to Secure Storage...' : 
             isProcessing ? 'Optimizing for Streaming...' : 
             isSavingToDb ? 'Finalizing Evidence...' : 'Video Ready!'}
          </h4>
          
          <div className="w-full max-w-xs bg-slate-200 rounded-full h-2 mt-4 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${isReady ? 'bg-green-500' : 'bg-blue-600'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">{progress}% Complete</p>
        </div>
      )}
    </div>
  );
}

// Minimal X icon import for the close button
function X(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
