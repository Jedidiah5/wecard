import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { PhotoUpload } from '@/components/PhotoUpload';
import { processImage, validateImageFile } from '@/lib/image-utils';

// Mock the image processing utilities
jest.mock('@/lib/image-utils', () => ({
  processImage: jest.fn(),
  validateImageFile: jest.fn(),
  createImagePreview: jest.fn(),
  revokeImagePreview: jest.fn(),
  formatFileSize: jest.fn(),
  getImageDimensions: jest.fn()
}));

const mockProcessImage = processImage as jest.MockedFunction<typeof processImage>;
const mockValidateImageFile = validateImageFile as jest.MockedFunction<typeof validateImageFile>;

describe('PhotoUpload Component', () => {
  const mockOnPhotoSelect = jest.fn();
  const mockOnPhotoRemove = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders upload area when no photo is selected', () => {
    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
      />
    );

    expect(screen.getByText('Photo (Optional)')).toBeInTheDocument();
    expect(screen.getByText('Tap to upload')).toBeInTheDocument();
    expect(screen.getByText('JPEG, PNG, WebP up to 10MB')).toBeInTheDocument();
  });

  it('displays photo when currentPhotoUrl is provided', () => {
    const photoUrl = 'https://example.com/photo.jpg';
    
    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
        currentPhotoUrl={photoUrl}
      />
    );

    const image = screen.getByAltText('Uploaded photo');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', photoUrl);
  });

  it('shows remove button when photo is displayed', () => {
    const photoUrl = 'https://example.com/photo.jpg';
    
    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
        currentPhotoUrl={photoUrl}
      />
    );

    const removeButton = screen.getByLabelText('Remove photo');
    expect(removeButton).toBeInTheDocument();
  });

  it('calls onPhotoRemove when remove button is clicked', () => {
    const photoUrl = 'https://example.com/photo.jpg';
    
    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
        currentPhotoUrl={photoUrl}
      />
    );

    const removeButton = screen.getByLabelText('Remove photo');
    fireEvent.click(removeButton);

    expect(mockOnPhotoRemove).toHaveBeenCalledTimes(1);
  });

  it('processes valid image file when selected', async () => {
    const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const mockProcessedImage = {
      file: mockFile,
      dataUrl: 'data:image/jpeg;base64,test',
      originalSize: 1000,
      processedSize: 800,
      compressionRatio: 20
    };

    mockValidateImageFile.mockReturnValue({ isValid: true });
    mockProcessImage.mockResolvedValue(mockProcessedImage);

    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
      />
    );

    const fileInput = screen.getByLabelText('Photo (Optional)').querySelector('input[type="file"]') as HTMLInputElement;
    
    // Simulate file selection
    Object.defineProperty(fileInput, 'files', {
      value: [mockFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    await waitFor(() => {
      expect(mockValidateImageFile).toHaveBeenCalledWith(mockFile);
      expect(mockProcessImage).toHaveBeenCalledWith(mockFile, {
        maxWidth: 800,
        maxHeight: 600,
        quality: 0.85,
        format: 'jpeg'
      });
      expect(mockOnPhotoSelect).toHaveBeenCalledWith(mockProcessedImage);
    });
  });

  it('shows error message for invalid file', async () => {
    const mockFile = new File(['test'], 'test.txt', { type: 'text/plain' });
    
    mockValidateImageFile.mockReturnValue({ 
      isValid: false, 
      error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.' 
    });

    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
      />
    );

    const fileInput = screen.getByLabelText('Photo (Optional)').querySelector('input[type="file"]') as HTMLInputElement;
    
    Object.defineProperty(fileInput, 'files', {
      value: [mockFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    await waitFor(() => {
      expect(screen.getByText('Invalid file type. Only JPEG, PNG, and WebP images are allowed.')).toBeInTheDocument();
    });

    expect(mockOnPhotoSelect).not.toHaveBeenCalled();
  });

  it('shows processing state during image processing', async () => {
    const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    
    mockValidateImageFile.mockReturnValue({ isValid: true });
    
    // Mock a delayed processing
    mockProcessImage.mockImplementation(() => 
      new Promise(resolve => setTimeout(resolve, 100))
    );

    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
      />
    );

    const fileInput = screen.getByLabelText('Photo (Optional)').querySelector('input[type="file"]') as HTMLInputElement;
    
    Object.defineProperty(fileInput, 'files', {
      value: [mockFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    // Should show processing state
    expect(screen.getByText('Validating image...')).toBeInTheDocument();
  });

  it('disables upload when disabled prop is true', () => {
    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
        disabled={true}
      />
    );

    const uploadArea = screen.getByText('Tap to upload').closest('div')?.parentElement;
    expect(uploadArea).toHaveClass('opacity-50', 'cursor-not-allowed');
  });

  it('handles drag and drop functionality', () => {
    render(
      <PhotoUpload
        onPhotoSelect={mockOnPhotoSelect}
        onPhotoRemove={mockOnPhotoRemove}
      />
    );

    const uploadArea = screen.getByText('Tap to upload').closest('div')?.parentElement;
    
    // Test drag enter
    fireEvent.dragEnter(uploadArea!);
    expect(uploadArea).toHaveClass('border-blue-400', 'bg-blue-50');

    // Test drag leave
    fireEvent.dragLeave(uploadArea!);
    expect(uploadArea).not.toHaveClass('border-blue-400', 'bg-blue-50');
  });
});