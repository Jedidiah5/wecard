import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { getFirebaseStorage, isFirebaseConfigured } from './firebase';
import { ProcessedImage } from './image-utils';

// Upload photo for a card using processed image with enhanced error handling
export const uploadCardPhoto = async (cardId: string, processedImage: ProcessedImage): Promise<string> => {
  // Check if Firebase is configured
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured. Please check your configuration.');
  }

  const { file } = processedImage;
  
  // Validate card ID
  if (!cardId || cardId.trim().length === 0) {
    throw new Error('Invalid card ID provided.');
  }
  
  // Get file extension from processed file type
  const extension = file.type.split('/')[1] || 'jpg';
  
  // Create storage reference with timestamp to avoid conflicts
  const timestamp = Date.now();
  const storage = getFirebaseStorage();
  
  // Clean up any existing photos for this card first
  try {
    await deleteExistingCardPhotos(cardId);
  } catch (cleanupError) {
    console.warn('Could not clean up existing photos:', cleanupError);
    // Continue with upload even if cleanup fails
  }
  
  const photoRef = ref(storage, `cards/${cardId}/photo_${timestamp}.${extension}`);
  
  try {
    // Set comprehensive metadata for the upload
    const metadata = {
      contentType: file.type,
      customMetadata: {
        cardId: cardId,
        originalSize: processedImage.originalSize.toString(),
        processedSize: processedImage.processedSize.toString(),
        compressionRatio: processedImage.compressionRatio.toString(),
        uploadedAt: new Date().toISOString(),
        version: '1.0'
      }
    };

    // Upload processed file with retry logic
    const snapshot = await uploadWithRetry(photoRef, file, metadata);
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    console.log(`Photo uploaded successfully: ${downloadURL}`);
    console.log(`Compression: ${processedImage.compressionRatio.toFixed(1)}% reduction`);
    
    return downloadURL;
  } catch (error) {
    console.error('Error uploading photo:', error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('storage/unauthorized')) {
        throw new Error('Upload failed: You do not have permission to upload photos.');
      } else if (error.message.includes('storage/canceled')) {
        throw new Error('Upload was canceled. Please try again.');
      } else if (error.message.includes('storage/quota-exceeded')) {
        throw new Error('Upload failed: Storage quota exceeded.');
      } else if (error.message.includes('network')) {
        throw new Error('Upload failed: Network error. Please check your connection and try again.');
      }
    }
    
    throw new Error('Failed to upload photo. Please try again.');
  }
};

// Helper function to upload with retry logic
const uploadWithRetry = async (photoRef: any, file: File, metadata: any, maxRetries: number = 3): Promise<any> => {
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await uploadBytes(photoRef, file, metadata);
    } catch (error) {
      lastError = error as Error;
      console.warn(`Upload attempt ${attempt} failed:`, error);
      
      // Don't retry on certain errors
      if (error instanceof Error && (
        error.message.includes('storage/unauthorized') ||
        error.message.includes('storage/quota-exceeded')
      )) {
        throw error;
      }
      
      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError || new Error('Upload failed after multiple attempts');
};

// Delete existing photos for a card to prevent accumulation
const deleteExistingCardPhotos = async (cardId: string): Promise<void> => {
  try {
    const storage = getFirebaseStorage();
    const cardFolderRef = ref(storage, `cards/${cardId}`);
    
    // List all files in the card folder
    const listResult = await listAll(cardFolderRef);
    
    // Delete all existing photos
    const deletePromises = listResult.items.map(itemRef => deleteObject(itemRef));
    await Promise.all(deletePromises);
    
    console.log(`Cleaned up ${listResult.items.length} existing photos for card ${cardId}`);
  } catch (error) {
    console.warn('Error cleaning up existing photos:', error);
    // Don't throw - this is a cleanup operation
  }
};

// Legacy function for backward compatibility
export const uploadCardPhotoFile = async (cardId: string, file: File): Promise<string> => {
  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.');
  }

  // Validate file size (5MB limit)
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    throw new Error('File size too large. Maximum size is 5MB.');
  }

  // Get file extension
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  
  // Create storage reference
  const storage = getFirebaseStorage();
  const photoRef = ref(storage, `cards/${cardId}/photo.${extension}`);
  
  try {
    // Upload file
    const snapshot = await uploadBytes(photoRef, file);
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return downloadURL;
  } catch (error) {
    console.error('Error uploading photo:', error);
    throw new Error('Failed to upload photo. Please try again.');
  }
};

// Delete photo for a card with enhanced error handling
export const deleteCardPhoto = async (cardId: string, photoUrl?: string): Promise<void> => {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured. Please check your configuration.');
  }

  try {
    const storage = getFirebaseStorage();
    
    if (photoUrl) {
      // Delete specific photo by URL
      try {
        // Extract the file path from the URL
        const url = new URL(photoUrl);
        const pathMatch = url.pathname.match(/\/o\/(.+)\?/);
        
        if (!pathMatch) {
          throw new Error('Invalid photo URL format');
        }
        
        const filePath = decodeURIComponent(pathMatch[1]);
        const photoRef = ref(storage, filePath);
        
        await deleteObject(photoRef);
        console.log(`Deleted photo: ${filePath}`);
      } catch (urlError) {
        console.warn('Could not delete photo by URL, trying folder cleanup:', urlError);
        // Fall back to deleting all photos in the card folder
        await deleteExistingCardPhotos(cardId);
      }
    } else {
      // Delete all photos for the card
      await deleteExistingCardPhotos(cardId);
    }
  } catch (error) {
    console.error('Error deleting photo:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('storage/object-not-found')) {
        console.log('Photo already deleted or does not exist');
        return; // Not an error if photo doesn't exist
      } else if (error.message.includes('storage/unauthorized')) {
        throw new Error('Delete failed: You do not have permission to delete photos.');
      }
    }
    
    throw new Error('Failed to delete photo. Please try again.');
  }
};

// Get photo URL for a card (if it exists) with enhanced search
export const getCardPhotoUrl = async (cardId: string): Promise<string | null> => {
  if (!isFirebaseConfigured()) {
    console.warn('Firebase is not configured, returning null for photo URL');
    return null;
  }

  try {
    const storage = getFirebaseStorage();
    const cardFolderRef = ref(storage, `cards/${cardId}`);
    
    // List all files in the card folder
    const listResult = await listAll(cardFolderRef);
    
    // Find the most recent photo (by timestamp in filename)
    let latestPhoto = null;
    let latestTimestamp = 0;
    
    for (const itemRef of listResult.items) {
      const fileName = itemRef.name;
      
      // Extract timestamp from filename (photo_timestamp.ext)
      const timestampMatch = fileName.match(/photo_(\d+)\./);
      if (timestampMatch) {
        const timestamp = parseInt(timestampMatch[1]);
        if (timestamp > latestTimestamp) {
          latestTimestamp = timestamp;
          latestPhoto = itemRef;
        }
      }
    }
    
    if (latestPhoto) {
      const url = await getDownloadURL(latestPhoto);
      return url;
    }
    
    // Fallback: try legacy naming convention
    const extensions = ['jpg', 'jpeg', 'png', 'webp'];
    
    for (const ext of extensions) {
      try {
        const photoRef = ref(storage, `cards/${cardId}/photo.${ext}`);
        const url = await getDownloadURL(photoRef);
        return url;
      } catch (error) {
        // Continue to next extension if file doesn't exist
        continue;
      }
    }
    
    return null; // No photo found
  } catch (error) {
    console.error('Error getting photo URL:', error);
    return null;
  }
};

// Get photo metadata for a card
export const getCardPhotoMetadata = async (cardId: string): Promise<{
  url: string;
  size: number;
  contentType: string;
  uploadedAt?: string;
  compressionRatio?: number;
} | null> => {
  if (!isFirebaseConfigured()) {
    return null;
  }

  try {
    const storage = getFirebaseStorage();
    const cardFolderRef = ref(storage, `cards/${cardId}`);
    
    // List all files in the card folder
    const listResult = await listAll(cardFolderRef);
    
    // Find the most recent photo
    let latestPhoto = null;
    let latestTimestamp = 0;
    
    for (const itemRef of listResult.items) {
      const fileName = itemRef.name;
      const timestampMatch = fileName.match(/photo_(\d+)\./);
      if (timestampMatch) {
        const timestamp = parseInt(timestampMatch[1]);
        if (timestamp > latestTimestamp) {
          latestTimestamp = timestamp;
          latestPhoto = itemRef;
        }
      }
    }
    
    if (latestPhoto) {
      const [url, metadata] = await Promise.all([
        getDownloadURL(latestPhoto),
        latestPhoto.getMetadata()
      ]);
      
      return {
        url,
        size: metadata.size,
        contentType: metadata.contentType || 'image/jpeg',
        uploadedAt: metadata.customMetadata?.uploadedAt,
        compressionRatio: metadata.customMetadata?.compressionRatio ? 
          parseFloat(metadata.customMetadata.compressionRatio) : undefined
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error getting photo metadata:', error);
    return null;
  }
};