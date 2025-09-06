/**
 * Image processing utilities for photo upload functionality
 * Handles resizing, compression, and optimization of uploaded images
 */

export interface ImageProcessingOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
}

export interface ProcessedImage {
  file: File;
  dataUrl: string;
  originalSize: number;
  processedSize: number;
  compressionRatio: number;
}

/**
 * Resize and compress an image file with enhanced optimization
 */
export const processImage = async (
  file: File,
  options: ImageProcessingOptions = {}
): Promise<ProcessedImage> => {
  const {
    maxWidth = 800,
    maxHeight = 600,
    quality = 0.85,
    format = 'jpeg'
  } = options;

  // Validate input
  if (!file || !(file instanceof File)) {
    throw new Error('Invalid file provided');
  }

  const validation = validateImageFile(file);
  if (!validation.isValid) {
    throw new Error(validation.error || 'Invalid image file');
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas context not available. Your browser may not support image processing.'));
      return;
    }

    // Set up timeout for image loading
    const timeout = setTimeout(() => {
      reject(new Error('Image processing timed out. The file may be corrupted.'));
    }, 30000); // 30 second timeout

    img.onload = () => {
      clearTimeout(timeout);
      
      try {
        // Get original dimensions
        const originalWidth = img.naturalWidth || img.width;
        const originalHeight = img.naturalHeight || img.height;
        
        if (originalWidth === 0 || originalHeight === 0) {
          reject(new Error('Invalid image dimensions'));
          return;
        }

        // Calculate new dimensions while maintaining aspect ratio
        let { width, height } = calculateOptimalDimensions(
          originalWidth, 
          originalHeight, 
          maxWidth, 
          maxHeight
        );

        // Set canvas dimensions
        canvas.width = width;
        canvas.height = height;

        // Enable image smoothing for better quality
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Clear canvas and draw image
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to blob with optimized settings
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to process image. The image may be corrupted.'));
              return;
            }

            // Create processed file with better naming
            const originalName = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
            const processedFile = new File(
              [blob],
              `${originalName}_optimized.${format === 'jpeg' ? 'jpg' : format}`,
              {
                type: `image/${format}`,
                lastModified: Date.now()
              }
            );

            // Create data URL for preview
            const reader = new FileReader();
            reader.onload = () => {
              const dataUrl = reader.result as string;
              const originalSize = file.size;
              const processedSize = processedFile.size;
              const compressionRatio = originalSize > 0 ? 
                ((originalSize - processedSize) / originalSize) * 100 : 0;

              console.log(`Image processed: ${originalWidth}x${originalHeight} → ${width}x${height}`);
              console.log(`Size: ${formatFileSize(originalSize)} → ${formatFileSize(processedSize)} (${compressionRatio.toFixed(1)}% reduction)`);

              resolve({
                file: processedFile,
                dataUrl,
                originalSize,
                processedSize,
                compressionRatio: Math.max(0, compressionRatio) // Ensure non-negative
              });
            };
            
            reader.onerror = () => reject(new Error('Failed to read processed image'));
            reader.readAsDataURL(processedFile);
          },
          `image/${format}`,
          quality
        );
      } catch (error) {
        clearTimeout(timeout);
        reject(new Error(`Image processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };

    img.onerror = () => {
      clearTimeout(timeout);
      reject(new Error('Failed to load image. The file may be corrupted or in an unsupported format.'));
    };
    
    // Load the image
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        img.src = e.target.result as string;
      } else {
        clearTimeout(timeout);
        reject(new Error('Failed to read image file'));
      }
    };
    
    reader.onerror = () => {
      clearTimeout(timeout);
      reject(new Error('Failed to read image file. The file may be corrupted.'));
    };
    
    reader.readAsDataURL(file);
  });
};

/**
 * Calculate optimal dimensions while maintaining aspect ratio
 */
const calculateOptimalDimensions = (
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } => {
  let width = originalWidth;
  let height = originalHeight;
  
  // Only resize if image is larger than max dimensions
  if (width > maxWidth || height > maxHeight) {
    const aspectRatio = width / height;
    
    // Determine which dimension is the limiting factor
    if (width / maxWidth > height / maxHeight) {
      // Width is the limiting factor
      width = maxWidth;
      height = width / aspectRatio;
    } else {
      // Height is the limiting factor
      height = maxHeight;
      width = height * aspectRatio;
    }
  }
  
  // Ensure dimensions are integers and at least 1px
  return {
    width: Math.max(1, Math.round(width)),
    height: Math.max(1, Math.round(height))
  };
};

/**
 * Validate image file type and size
 */
export const validateImageFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.'
    };
  }

  // Check file size (10MB limit for original file)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: 'File size too large. Maximum size is 10MB.'
    };
  }

  return { isValid: true };
};

/**
 * Create a preview URL for an image file
 */
export const createImagePreview = (file: File): string => {
  return URL.createObjectURL(file);
};

/**
 * Revoke a preview URL to free memory
 */
export const revokeImagePreview = (url: string): void => {
  if (url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
};

/**
 * Get image dimensions from file
 */
export const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };
    
    img.onerror = () => reject(new Error('Failed to load image'));
    
    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};