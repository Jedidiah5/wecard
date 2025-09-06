import { NextRequest, NextResponse } from 'next/server';
import { uploadCardPhoto, deleteCardPhoto, getCardPhotoMetadata } from '@/lib/storage';
import { processImage, validateImageFile } from '@/lib/image-utils';
import { getCard } from '@/lib/firestore';

// Upload photo for a card
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const cardId = formData.get('cardId') as string;
    const file = formData.get('photo') as File;

    if (!cardId) {
      return NextResponse.json(
        { success: false, error: { code: 'MISSING_CARD_ID', message: 'Card ID is required' } },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json(
        { success: false, error: { code: 'MISSING_FILE', message: 'Photo file is required' } },
        { status: 400 }
      );
    }

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_FILE', message: validation.error || 'Invalid file' } },
        { status: 400 }
      );
    }

    // Check if card exists
    const card = await getCard(cardId);
    if (!card) {
      return NextResponse.json(
        { success: false, error: { code: 'CARD_NOT_FOUND', message: 'Card not found' } },
        { status: 404 }
      );
    }

    // Process image
    const processedImage = await processImage(file, {
      maxWidth: 800,
      maxHeight: 600,
      quality: 0.85,
      format: 'jpeg'
    });

    // Upload to Firebase Storage
    const photoUrl = await uploadCardPhoto(cardId, processedImage);

    return NextResponse.json({
      success: true,
      data: {
        photoUrl,
        metadata: {
          originalSize: processedImage.originalSize,
          processedSize: processedImage.processedSize,
          compressionRatio: processedImage.compressionRatio
        }
      }
    });

  } catch (error) {
    console.error('Photo upload error:', error);
    
    let errorMessage = 'An error occurred while uploading the photo';
    let errorCode = 'INTERNAL_ERROR';
    
    if (error instanceof Error) {
      if (error.message.includes('Firebase is not configured')) {
        errorCode = 'FIREBASE_NOT_CONFIGURED';
        errorMessage = 'Storage service is not available';
      } else if (error.message.includes('permission')) {
        errorCode = 'PERMISSION_DENIED';
        errorMessage = 'You do not have permission to upload photos';
      } else if (error.message.includes('quota')) {
        errorCode = 'QUOTA_EXCEEDED';
        errorMessage = 'Storage quota exceeded';
      } else if (error.message.includes('network')) {
        errorCode = 'NETWORK_ERROR';
        errorMessage = 'Network error. Please check your connection and try again';
      } else {
        errorMessage = error.message;
      }
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: errorCode, 
          message: errorMessage,
          details: error instanceof Error ? error.message : 'Unknown error'
        } 
      },
      { status: 500 }
    );
  }
}

// Delete photo for a card
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cardId = searchParams.get('cardId');
    const photoUrl = searchParams.get('photoUrl');

    if (!cardId) {
      return NextResponse.json(
        { success: false, error: { code: 'MISSING_CARD_ID', message: 'Card ID is required' } },
        { status: 400 }
      );
    }

    // Check if card exists
    const card = await getCard(cardId);
    if (!card) {
      return NextResponse.json(
        { success: false, error: { code: 'CARD_NOT_FOUND', message: 'Card not found' } },
        { status: 404 }
      );
    }

    // Delete photo from Firebase Storage
    await deleteCardPhoto(cardId, photoUrl || undefined);

    return NextResponse.json({
      success: true,
      data: { message: 'Photo deleted successfully' }
    });

  } catch (error) {
    console.error('Photo deletion error:', error);
    
    let errorMessage = 'An error occurred while deleting the photo';
    let errorCode = 'INTERNAL_ERROR';
    
    if (error instanceof Error) {
      if (error.message.includes('Firebase is not configured')) {
        errorCode = 'FIREBASE_NOT_CONFIGURED';
        errorMessage = 'Storage service is not available';
      } else if (error.message.includes('permission')) {
        errorCode = 'PERMISSION_DENIED';
        errorMessage = 'You do not have permission to delete photos';
      } else {
        errorMessage = error.message;
      }
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: errorCode, 
          message: errorMessage,
          details: error instanceof Error ? error.message : 'Unknown error'
        } 
      },
      { status: 500 }
    );
  }
}

// Get photo metadata for a card
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cardId = searchParams.get('cardId');

    if (!cardId) {
      return NextResponse.json(
        { success: false, error: { code: 'MISSING_CARD_ID', message: 'Card ID is required' } },
        { status: 400 }
      );
    }

    // Check if card exists
    const card = await getCard(cardId);
    if (!card) {
      return NextResponse.json(
        { success: false, error: { code: 'CARD_NOT_FOUND', message: 'Card not found' } },
        { status: 404 }
      );
    }

    // Get photo metadata
    const metadata = await getCardPhotoMetadata(cardId);

    if (!metadata) {
      return NextResponse.json(
        { success: false, error: { code: 'PHOTO_NOT_FOUND', message: 'No photo found for this card' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: metadata
    });

  } catch (error) {
    console.error('Photo metadata retrieval error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'INTERNAL_ERROR', 
          message: 'An error occurred while retrieving photo metadata',
          details: error instanceof Error ? error.message : 'Unknown error'
        } 
      },
      { status: 500 }
    );
  }
}