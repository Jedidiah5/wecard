import {
  validateImageFile,
  formatFileSize,
  createImagePreview,
  revokeImagePreview,
  processImage,
  getImageDimensions
} from '@/lib/image-utils';

// Mock URL.createObjectURL and URL.revokeObjectURL
global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

describe('Image Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('validateImageFile', () => {
    it('validates JPEG files correctly', () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const result = validateImageFile(file);
      
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('validates PNG files correctly', () => {
      const file = new File(['test'], 'test.png', { type: 'image/png' });
      const result = validateImageFile(file);
      
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('validates WebP files correctly', () => {
      const file = new File(['test'], 'test.webp', { type: 'image/webp' });
      const result = validateImageFile(file);
      
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('rejects invalid file types', () => {
      const file = new File(['test'], 'test.txt', { type: 'text/plain' });
      const result = validateImageFile(file);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid file type. Only JPEG, PNG, and WebP images are allowed.');
    });

    it('rejects files that are too large', () => {
      // Create a mock file that's larger than 10MB
      const largeFile = new File(['x'.repeat(11 * 1024 * 1024)], 'large.jpg', { 
        type: 'image/jpeg' 
      });
      
      const result = validateImageFile(largeFile);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('File size too large. Maximum size is 10MB.');
    });

    it('accepts files within size limit', () => {
      // Create a mock file that's smaller than 10MB
      const smallFile = new File(['x'.repeat(1024)], 'small.jpg', { 
        type: 'image/jpeg' 
      });
      
      const result = validateImageFile(smallFile);
      
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });
  });

  describe('formatFileSize', () => {
    it('formats bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(500)).toBe('500 Bytes');
    });

    it('formats kilobytes correctly', () => {
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });

    it('formats megabytes correctly', () => {
      expect(formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1.5 MB');
    });

    it('formats gigabytes correctly', () => {
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
      expect(formatFileSize(2.5 * 1024 * 1024 * 1024)).toBe('2.5 GB');
    });
  });

  describe('createImagePreview', () => {
    it('creates preview URL for image file', () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const previewUrl = createImagePreview(file);
      
      expect(URL.createObjectURL).toHaveBeenCalledWith(file);
      expect(previewUrl).toBe('blob:mock-url');
    });
  });

  describe('revokeImagePreview', () => {
    it('revokes blob URLs', () => {
      const blobUrl = 'blob:mock-url';
      revokeImagePreview(blobUrl);
      
      expect(URL.revokeObjectURL).toHaveBeenCalledWith(blobUrl);
    });

    it('does not revoke non-blob URLs', () => {
      const httpUrl = 'https://example.com/image.jpg';
      revokeImagePreview(httpUrl);
      
      expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    });
  });

  describe('processImage', () => {
    it('should reject invalid files', async () => {
      await expect(processImage(null as any)).rejects.toThrow('Invalid file provided');
    });

    it('should reject files that fail validation', async () => {
      const file = new File(['test'], 'test.txt', { type: 'text/plain' });
      
      await expect(processImage(file)).rejects.toThrow('Invalid file type');
    });
  });

  describe('getImageDimensions', () => {
    it('should be a function', () => {
      expect(typeof getImageDimensions).toBe('function');
    });
  });
});  
describe('processImage', () => {
    // Mock canvas and image elements
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: jest.fn(() => ({
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high',
        clearRect: jest.fn(),
        drawImage: jest.fn()
      })),
      toBlob: jest.fn()
    };

    const mockImage = {
      naturalWidth: 1200,
      naturalHeight: 800,
      width: 1200,
      height: 800,
      onload: null as any,
      onerror: null as any,
      src: ''
    };

    beforeEach(() => {
      // Mock document.createElement
      jest.spyOn(document, 'createElement').mockImplementation((tagName) => {
        if (tagName === 'canvas') return mockCanvas as any;
        return {} as any;
      });

      // Mock Image constructor
      (global as any).Image = jest.fn(() => mockImage);

      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: jest.fn(),
        onload: null as any,
        onerror: null as any,
        result: 'data:image/jpeg;base64,mockdata'
      };
      (global as any).FileReader = jest.fn(() => mockFileReader);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should process image with default options', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const mockBlob = new Blob(['processed'], { type: 'image/jpeg' });
      
      // Setup mocks
      mockCanvas.toBlob.mockImplementation((callback) => {
        callback(mockBlob);
      });

      const processPromise = processImage(file);

      // Simulate image load
      setTimeout(() => {
        if (mockImage.onload) mockImage.onload({} as any);
      }, 0);

      // Simulate FileReader load for processed image
      setTimeout(() => {
        const readers = (FileReader as any).mock.instances;
        if (readers.length > 1 && readers[1].onload) {
          readers[1].result = 'data:image/jpeg;base64,processed';
          readers[1].onload({} as any);
        }
      }, 10);

      const result = await processPromise;

      expect(result).toHaveProperty('file');
      expect(result).toHaveProperty('dataUrl');
      expect(result).toHaveProperty('originalSize');
      expect(result).toHaveProperty('processedSize');
      expect(result).toHaveProperty('compressionRatio');
    });

    it('should reject invalid files', async () => {
      await expect(processImage(null as any)).rejects.toThrow('Invalid file provided');
    });

    it('should handle image load errors', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      
      const processPromise = processImage(file);

      // Simulate image error
      setTimeout(() => {
        if (mockImage.onerror) mockImage.onerror({} as any);
      }, 0);

      await expect(processPromise).rejects.toThrow('Failed to load image');
    });

    it('should handle canvas context unavailable', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      
      mockCanvas.getContext.mockReturnValue(null);

      await expect(processImage(file)).rejects.toThrow('Canvas context not available');
    });

    it('should timeout on long processing', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      
      // Don't trigger onload to simulate timeout
      const processPromise = processImage(file);

      // Fast-forward time
      jest.useFakeTimers();
      setTimeout(() => {
        jest.advanceTimersByTime(31000); // Advance past 30s timeout
      }, 0);

      await expect(processPromise).rejects.toThrow('Image processing timed out');
      
      jest.useRealTimers();
    });
  });

  describe('getImageDimensions', () => {
    const mockImage = {
      naturalWidth: 1200,
      naturalHeight: 800,
      onload: null as any,
      onerror: null as any,
      src: ''
    };

    beforeEach(() => {
      (global as any).Image = jest.fn(() => mockImage);
      
      const mockFileReader = {
        readAsDataURL: jest.fn(),
        onload: null as any,
        onerror: null as any,
        result: 'data:image/jpeg;base64,mockdata'
      };
      (global as any).FileReader = jest.fn(() => mockFileReader);
    });

    it('should return image dimensions', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      
      const dimensionsPromise = getImageDimensions(file);

      // Simulate successful load
      setTimeout(() => {
        if (mockImage.onload) mockImage.onload({} as any);
      }, 0);

      const dimensions = await dimensionsPromise;

      expect(dimensions).toEqual({
        width: 1200,
        height: 800
      });
    });

    it('should handle image load errors', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      
      const dimensionsPromise = getImageDimensions(file);

      // Simulate error
      setTimeout(() => {
        if (mockImage.onerror) mockImage.onerror({} as any);
      }, 0);

      await expect(dimensionsPromise).rejects.toThrow('Failed to load image');
    });
  });