'use client';

import React, { useState, useCallback, useRef } from 'react';
import { Button } from './ui/Button';
import { Loading } from './ui/Loading';
import {
  processImage,
  validateImageFile,
  createImagePreview,
  revokeImagePreview,
  formatFileSize,
  getImageDimensions,
  ProcessedImage
} from '@/lib/image-utils';

interface PhotoUploadProps {
  onPhotoSelect: (processedImage: ProcessedImage) => void;
  onPhotoRemove: () => void;
  currentPhotoUrl?: string;
  disabled?: boolean;
  className?: string;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({
  onPhotoSelect,
  onPhotoRemove,
  currentPhotoUrl,
  disabled = false,
  className = ''
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);
  const [processingProgress, setProcessingProgress] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file selection with enhanced error handling and progress tracking
  const handleFileSelect = useCallback(async (file: File) => {
    setError('');
    setIsProcessing(true);
    setProcessingProgress('Validating image...');

    try {
      // Validate file
      const validation = validateImageFile(file);
      if (!validation.isValid) {
        setError(validation.error || 'Invalid file');
        return;
      }

      setProcessingProgress('Analyzing image properties...');
      
      // Get original dimensions for display and validation
      const dimensions = await getImageDimensions(file);
      console.log(`Original image: ${dimensions.width}x${dimensions.height}, ${formatFileSize(file.size)}`);

      // Check for extremely large images that might cause issues
      if (dimensions.width > 5000 || dimensions.height > 5000) {
        console.warn('Very large image detected, processing may take longer');
        setProcessingProgress('Processing large image (this may take a moment)...');
      } else {
        setProcessingProgress('Optimizing image for web...');
      }

      // Process image with optimization
      const processedImage = await processImage(file, {
        maxWidth: 800,
        maxHeight: 600,
        quality: 0.85,
        format: 'jpeg'
      });

      console.log(`Processed image: ${formatFileSize(processedImage.processedSize)} (${processedImage.compressionRatio.toFixed(1)}% compression)`);

      // Provide user feedback about the optimization
      if (processedImage.compressionRatio > 50) {
        console.log('Significant compression achieved - image optimized for faster loading');
      }

      setProcessingProgress('Finalizing...');
      
      // Small delay to show completion
      await new Promise(resolve => setTimeout(resolve, 300));

      onPhotoSelect(processedImage);
    } catch (err) {
      console.error('Image processing error:', err);
      
      // Provide more specific error messages
      let errorMessage = 'Failed to process image';
      if (err instanceof Error) {
        if (err.message.includes('timed out')) {
          errorMessage = 'Image processing timed out. Please try a smaller image or different format.';
        } else if (err.message.includes('corrupted')) {
          errorMessage = 'The image file appears to be corrupted. Please try a different image.';
        } else if (err.message.includes('Canvas context')) {
          errorMessage = 'Your browser does not support image processing. Please try a different browser.';
        } else if (err.message.includes('dimensions')) {
          errorMessage = 'Invalid image dimensions. Please try a different image.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
      setProcessingProgress('');
    }
  }, [onPhotoSelect]);

  // Handle file input change
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Reset input value to allow selecting the same file again
    event.target.value = '';
  };

  // Handle drag and drop
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  }, [disabled, handleFileSelect]);

  // Handle click to open file dialog
  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Handle photo removal
  const handleRemove = () => {
    if (currentPhotoUrl) {
      revokeImagePreview(currentPhotoUrl);
    }
    onPhotoRemove();
    setError('');
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <label className="text-sm font-medium leading-none">
        Photo (Optional)
      </label>
      
      {!currentPhotoUrl ? (
        <div
          className={`
            relative border-2 border-dashed rounded-lg p-4 sm:p-6 text-center transition-all duration-200 touch-manipulation
            ${dragActive 
              ? 'border-blue-400 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            ${error ? 'border-red-300 bg-red-50' : ''}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleInputChange}
            className="hidden"
            disabled={disabled || isProcessing}
          />
          
          {isProcessing ? (
            <div className="flex flex-col items-center space-y-3">
              <Loading size="sm" />
              <div className="text-sm text-gray-600">
                <div>{processingProgress}</div>
                <div className="text-xs text-gray-500 mt-1">
                  This may take a moment...
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              <div className="text-sm text-gray-600">
                <span className="font-medium">Tap to upload</span> or drag and drop
              </div>
              <div className="text-xs text-gray-500">
                JPEG, PNG, WebP up to 10MB
              </div>
              <div className="text-xs text-gray-400">
                Images will be automatically optimized
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="relative group">
          <img
            src={currentPhotoUrl}
            alt="Uploaded photo"
            className="w-full h-48 object-cover rounded-lg border border-gray-200"
          />
          
          {/* Overlay with actions */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-2">
              <Button
                onClick={handleClick}
                variant="secondary"
                size="sm"
                className="bg-white text-gray-700 hover:bg-gray-50"
                disabled={disabled || isProcessing}
              >
                Replace
              </Button>
              <Button
                onClick={handleRemove}
                variant="secondary"
                size="sm"
                className="bg-red-500 text-white hover:bg-red-600"
                disabled={disabled || isProcessing}
              >
                Remove
              </Button>
            </div>
          </div>
          
          {/* Remove button for mobile */}
          <button
            onClick={handleRemove}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors touch-manipulation sm:hidden"
            aria-label="Remove photo"
            disabled={disabled || isProcessing}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}
      
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;