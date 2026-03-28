'use client';

// Document upload component with drag-and-drop support

import { useState, useRef } from 'react';
import { uploadAgentDocumentFile } from '@/server/services/agent-service';

interface DocumentUploadProps {
  onUploadComplete: (url: string) => void;
  currentUrl?: string;
  agentId?: string;
  documentType?: string;
}

export function DocumentUpload({
  onUploadComplete,
  currentUrl,
  agentId,
  documentType = 'eo_certificate',
}: DocumentUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    setUploadProgress(0);

    // Validate file type
    if (file.type !== 'application/pdf') {
      setUploadError('Only PDF files are allowed');
      setIsUploading(false);
      return;
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError('File size must be less than 10MB');
      setIsUploading(false);
      return;
    }

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      // For now, we'll use a temporary approach since we need agentId
      // In a real implementation, this would be handled differently
      // For the onboarding flow, we'll store the file temporarily
      // and upload it after the agent record is created
      
      // Create a temporary URL for preview
      const tempUrl = URL.createObjectURL(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // Store file in component state or pass to parent
      // In production, you'd upload to Supabase Storage here
      onUploadComplete(tempUrl);
      
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFileSelect}
          className="hidden"
        />

        {isUploading ? (
          <div className="space-y-2">
            <div className="text-blue-600 text-4xl">↑</div>
            <p className="text-sm text-gray-600">Uploading...</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-gray-500">{uploadProgress}%</p>
          </div>
        ) : currentUrl ? (
          <div className="space-y-2">
            <div className="text-green-600 text-4xl">✓</div>
            <p className="text-sm text-gray-600">Document uploaded</p>
            <button
              type="button"
              onClick={handleBrowseClick}
              className="text-blue-600 text-sm hover:underline"
            >
              Replace document
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-gray-400 text-4xl">📄</div>
            <p className="text-sm text-gray-600">
              Drag and drop your E&O certificate here, or
            </p>
            <button
              type="button"
              onClick={handleBrowseClick}
              className="text-blue-600 text-sm hover:underline"
            >
              browse files
            </button>
            <p className="text-xs text-gray-500">PDF only, max 10MB</p>
          </div>
        )}
      </div>

      {uploadError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600 text-sm">{uploadError}</p>
        </div>
      )}

      {currentUrl && !isUploading && (
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
          <div className="flex items-center space-x-2">
            <span className="text-gray-600">📄</span>
            <span className="text-sm text-gray-700">E&O Certificate</span>
          </div>
          <a
            href={currentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 text-sm hover:underline"
          >
            View
          </a>
        </div>
      )}
    </div>
  );
}
