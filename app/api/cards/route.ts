import { NextRequest, NextResponse } from 'next/server';
import { createCard, getCard, updateCardPaymentStatus } from '@/lib/firestore';
import { Card } from '@/types';

// Create a new card (initially unpaid)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { template, recipientName, message, photoUrl } = body;

    // Validate required fields
    if (!template || !recipientName || !message) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'MISSING_REQUIRED_FIELDS', 
            message: 'Template, recipient name, and message are required' 
          } 
        },
        { status: 400 }
      );
    }

    // Create card data (initially unpaid)
    const cardData: Omit<Card, 'id' | 'createdAt' | 'updatedAt'> = {
      template,
      recipientName,
      message,
      photoUrl: photoUrl || undefined,
      paid: false
    };

    // Store card in Firestore
    const cardId = await createCard(cardData);

    return NextResponse.json({
      success: true,
      data: {
        cardId,
        cardUrl: `/card/${cardId}`
      }
    });

  } catch (error) {
    console.error('Card creation error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'INTERNAL_ERROR', 
          message: 'An error occurred while creating the card',
          details: error instanceof Error ? error.message : 'Unknown error'
        } 
      },
      { status: 500 }
    );
  }
}

// Get card by ID from query parameter
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cardId = searchParams.get('id');

    if (!cardId) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'MISSING_CARD_ID', 
            message: 'Card ID is required' 
          } 
        },
        { status: 400 }
      );
    }

    // Retrieve card from Firestore
    const card = await getCard(cardId);

    if (!card) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'CARD_NOT_FOUND', 
            message: 'Card not found' 
          } 
        },
        { status: 404 }
      );
    }

    // Check if card is paid (accessible)
    if (!card.paid) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'ACCESS_DENIED', 
            message: 'Access denied. Card has not been paid for.' 
          } 
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: card
    });

  } catch (error) {
    console.error('Card retrieval error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'INTERNAL_ERROR', 
          message: 'An error occurred while retrieving the card',
          details: error instanceof Error ? error.message : 'Unknown error'
        } 
      },
      { status: 500 }
    );
  }
}

// Update card payment status
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { cardId, paid, photoUrl } = body;

    if (!cardId) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'MISSING_CARD_ID', 
            message: 'Card ID is required' 
          } 
        },
        { status: 400 }
      );
    }

    // Check if card exists
    const existingCard = await getCard(cardId);
    if (!existingCard) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'CARD_NOT_FOUND', 
            message: 'Card not found' 
          } 
        },
        { status: 404 }
      );
    }

    // Update payment status if provided
    if (typeof paid === 'boolean') {
      await updateCardPaymentStatus(cardId, paid);
    }

    // Update photo URL if provided (handled in firestore.ts updateCard function)
    if (photoUrl) {
      // This would require an additional updateCard function in firestore.ts
      // For now, we'll handle photo updates in the payment route
    }

    return NextResponse.json({
      success: true,
      data: {
        cardId,
        updated: true
      }
    });

  } catch (error) {
    console.error('Card update error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'INTERNAL_ERROR', 
          message: 'An error occurred while updating the card',
          details: error instanceof Error ? error.message : 'Unknown error'
        } 
      },
      { status: 500 }
    );
  }
}