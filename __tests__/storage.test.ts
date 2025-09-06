import { 
  uploadCardPhoto, 
  deleteCardPhoto, 
  getCardPhotoUrl, 
  getCardPhotoMetadata 
} from '@/lib/storage';
import { ProcessedImage } from '@/lib/image-utils';
import { getFirebaseStorage, isFirebaseConfigured } from '@/lib/firebase';

// Mock Firebase modules
jest.mock('@/lib/firebase', () => ({
  getFirebaseStorage: jest.fn(),
  isFirebaseConfigured: jest.fn()
}));

jest.mock('firebase/storage', () => ({
  ref: jest.fn(),
  uploadBytes: jest.fn(),
  getDownloadURL: jest.fn(),
  deleteObject: jest.fn(),
  listAll: jest.fn()
}));

const mockGetFirebaseStorage = getFirebaseStorage as jest.MockedFunction<typeof getFirebaseStorage>;
const mockIsFirebaseConfigured = isFirebaseConfigured as jest.MockedFunction<typeof isFirebaseConfigured>;

// Import mocked Firebase functions
const { ref, uploadBytes, getDownloadURL, deleteObject, listAll } = require('firebase/storage');

describe('Storage Functions', () => {
  const mockCardId = 'test-card-123';
  const mockProcessedImage: ProcessedImage = {
    file: new File(['test'], 'test.jpg', { type: 'image/jpeg' }),
    dataUrl: 'data:image/jpeg;base64,test',
    originalSize: 1000,
    processedSize: 800,
    compressionRatio: 20
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockIsFirebaseConfigured.mockReturnValue(true);
    mockGetFirebaseStorage.mockReturnValue({} as any);
  });

  describe('uploadCardPhoto', () => {
    it('should upload photo successfully', async () => {
      const mockPhotoRef = { name: 'photo_123.jpg' };
      const mockSnapshot = { ref: mockPhotoRef };
      const mockDownloadURL = 'https://example.com/photo.jpg';

      ref.mockReturnValue(mockPhotoRef);
      uploadBytes.mockResolvedValue(mockSnapshot);
      getDownloadURL.mockResolvedValue(mockDownloadURL);
      listAll.mockResolvedValue({ items: [] }); // No existing photos

      const result = await uploadCardPhoto(mockCardId, mockProcessedImage);

      expect(result).toBe(mockDownloadURL);
      expect(ref).toHaveBeenCalledWith(
        expect.anything(),
        expect.stringMatching(/^cards\/test-card-123\/photo_\d+\.jpeg$/)
      );
      expect(uploadBytes).toHaveBeenCalledWith(
        mockPhotoRef,
        mockProcessedImage.file,
        expect.objectContaining({
          contentType: 'image/jpeg',
          customMetadata: expect.objectContaining({
            cardId: mockCardId,
            originalSize: '1000',
            processedSize: '800',
            compressionRatio: '20'
          })
        })
      );
    });

    it('should throw error when Firebase is not configured', async () => {
      mockIsFirebaseConfigured.mockReturnValue(false);

      await expect(uploadCardPhoto(mockCardId, mockProcessedImage))
        .rejects.toThrow('Firebase is not configured');
    });

    it('should throw error for invalid card ID', async () => {
      await expect(uploadCardPhoto('', mockProcessedImage))
        .rejects.toThrow('Invalid card ID provided');
    });

    it('should retry upload on network errors', async () => {
      const mockPhotoRef = { name: 'photo_123.jpg' };
      const mockSnapshot = { ref: mockPhotoRef };
      const mockDownloadURL = 'https://example.com/photo.jpg';

      ref.mockReturnValue(mockPhotoRef);
      listAll.mockResolvedValue({ items: [] });
      
      // First attempt fails, second succeeds
      uploadBytes
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(mockSnapshot);
      
      getDownloadURL.mockResolvedValue(mockDownloadURL);

      const result = await uploadCardPhoto(mockCardId, mockProcessedImage);

      expect(result).toBe(mockDownloadURL);
      expect(uploadBytes).toHaveBeenCalledTimes(2);
    });

    it('should not retry on authorization errors', async () => {
      const mockPhotoRef = { name: 'photo_123.jpg' };

      ref.mockReturnValue(mockPhotoRef);
      listAll.mockResolvedValue({ items: [] });
      uploadBytes.mockRejectedValue(new Error('storage/unauthorized'));

      await expect(uploadCardPhoto(mockCardId, mockProcessedImage))
        .rejects.toThrow('Upload failed: You do not have permission to upload photos');

      expect(uploadBytes).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteCardPhoto', () => {
    it('should delete photo by URL successfully', async () => {
      const photoUrl = 'https://firebasestorage.googleapis.com/v0/b/bucket/o/cards%2Ftest-card-123%2Fphoto.jpg?token=123';
      const mockPhotoRef = { name: 'photo.jpg' };

      ref.mockReturnValue(mockPhotoRef);
      deleteObject.mockResolvedValue(undefined);

      await deleteCardPhoto(mockCardId, photoUrl);

      expect(ref).toHaveBeenCalledWith(expect.anything(), 'cards/test-card-123');
      expect(deleteObject).toHaveBeenCalledWith(mockPhotoRef);
    });

    it('should delete all photos when no URL provided', async () => {
      const mockItems = [
        { name: 'photo_123.jpg' },
        { name: 'photo_456.jpg' }
      ];

      listAll.mockResolvedValue({ items: mockItems });
      deleteObject.mockResolvedValue(undefined);

      await deleteCardPhoto(mockCardId);

      expect(listAll).toHaveBeenCalled();
      expect(deleteObject).toHaveBeenCalledTimes(2);
    });

    it('should handle non-existent photo gracefully', async () => {
      const photoUrl = 'https://firebasestorage.googleapis.com/v0/b/bucket/o/cards%2Ftest-card-123%2Fphoto.jpg?token=123';
      
      deleteObject.mockRejectedValue(new Error('storage/object-not-found'));

      // Should not throw error
      await expect(deleteCardPhoto(mockCardId, photoUrl)).resolves.toBeUndefined();
    });

    it('should throw error when Firebase is not configured', async () => {
      mockIsFirebaseConfigured.mockReturnValue(false);

      await expect(deleteCardPhoto(mockCardId))
        .rejects.toThrow('Firebase is not configured');
    });
  });

  describe('getCardPhotoUrl', () => {
    it('should return latest photo URL', async () => {
      const mockItems = [
        { name: 'photo_123.jpg', getDownloadURL: jest.fn() },
        { name: 'photo_456.jpg', getDownloadURL: jest.fn() }
      ];
      const mockDownloadURL = 'https://example.com/photo_456.jpg';

      listAll.mockResolvedValue({ items: mockItems });
      getDownloadURL.mockResolvedValue(mockDownloadURL);

      const result = await getCardPhotoUrl(mockCardId);

      expect(result).toBe(mockDownloadURL);
      expect(getDownloadURL).toHaveBeenCalledWith(mockItems[1]); // Latest timestamp
    });

    it('should return null when no photos exist', async () => {
      listAll.mockResolvedValue({ items: [] });
      getDownloadURL.mockRejectedValue(new Error('storage/object-not-found'));

      const result = await getCardPhotoUrl(mockCardId);

      expect(result).toBeNull();
    });

    it('should return null when Firebase is not configured', async () => {
      mockIsFirebaseConfigured.mockReturnValue(false);

      const result = await getCardPhotoUrl(mockCardId);

      expect(result).toBeNull();
    });
  });

  describe('getCardPhotoMetadata', () => {
    it('should return photo metadata', async () => {
      const mockItem = {
        name: 'photo_123.jpg',
        getMetadata: jest.fn().mockResolvedValue({
          size: 1024,
          contentType: 'image/jpeg',
          customMetadata: {
            uploadedAt: '2023-01-01T00:00:00.000Z',
            compressionRatio: '20'
          }
        })
      };
      const mockDownloadURL = 'https://example.com/photo.jpg';

      listAll.mockResolvedValue({ items: [mockItem] });
      getDownloadURL.mockResolvedValue(mockDownloadURL);

      const result = await getCardPhotoMetadata(mockCardId);

      expect(result).toEqual({
        url: mockDownloadURL,
        size: 1024,
        contentType: 'image/jpeg',
        uploadedAt: '2023-01-01T00:00:00.000Z',
        compressionRatio: 20
      });
    });

    it('should return null when no photos exist', async () => {
      listAll.mockResolvedValue({ items: [] });

      const result = await getCardPhotoMetadata(mockCardId);

      expect(result).toBeNull();
    });

    it('should return null when Firebase is not configured', async () => {
      mockIsFirebaseConfigured.mockReturnValue(false);

      const result = await getCardPhotoMetadata(mockCardId);

      expect(result).toBeNull();
    });
  });
});