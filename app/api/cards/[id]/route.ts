import { NextRequest, NextResponse } from 'next/server';
import { getCard } from '@/lib/firestore';

// Get specific card by ID (from URL parameter)
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cardId = params.id;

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