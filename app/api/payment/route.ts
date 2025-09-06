import { NextRequest, NextResponse } from 'next/server';
import { verifyPayment } from '@/lib/paystack';
import { getFirebaseDb } from '@/lib/firebase';
import { collection, addDoc, updateDoc, doc, getDoc } from 'firebase/firestore';
import { createCard, updateCardPaymentStatus } from '@/lib/firestore';
import { Card } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reference, cardData } = body;

    if (!reference) {
      return NextResponse.json(
        { success: false, error: { code: 'MISSING_REFERENCE', message: 'Payment reference is required' } },
        { status: 400 }
      );
    }

    if (!cardData) {
      return NextResponse.json(
        { success: false, error: { code: 'MISSING_CARD_DATA', message: 'Card data is required' } },
        { status: 400 }
      );
    }

    // Verify payment with Paystack
    const paymentVerification = await verifyPayment(reference);

    if (!paymentVerification.status) {
      return NextResponse.json(
        { success: false, error: { code: 'PAYMENT_VERIFICATION_FAILED', message: 'Payment verification failed' } },
        { status: 400 }
      );
    }

    const paymentData = paymentVerification.data;

    // Check if payment was successful
    if (paymentData.status !== 'success') {
      return NextResponse.json(
        { success: false, error: { code: 'PAYMENT_NOT_SUCCESSFUL', message: 'Payment was not successful' } },
        { status: 400 }
      );
    }

    // Check if cardId is provided (card was pre-created) or create new card
    let cardId: string;
    
    if (cardData.cardId) {
      // Update existing card to paid status
      cardId = cardData.cardId;
      await updateCardPaymentStatus(cardId, true);
    } else {
      // Create new card with paid status
      const cardToStore: Omit<Card, 'id' | 'createdAt' | 'updatedAt'> = {
        template: cardData.template,
        recipientName: cardData.recipientName,
        message: cardData.message,
        photoUrl: cardData.photoUrl || undefined,
        paid: true
      };
      
      cardId = await createCard(cardToStore);
    }

    // Return success response with card ID
    return NextResponse.json({
      success: true,
      data: {
        cardId,
        paymentReference: reference,
        amount: paymentData.amount / 100, // Convert from kobo to naira
        cardUrl: `/card/${cardId}`
      }
    });

  } catch (error) {
    console.error('Payment processing error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'INTERNAL_ERROR', 
          message: 'An error occurred while processing the payment',
          details: error instanceof Error ? error.message : 'Unknown error'
        } 
      },
      { status: 500 }
    );
  }
}

// Update card with photo URL after upload
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { cardId, photoUrl } = body;

    if (!cardId || !photoUrl) {
      return NextResponse.json(
        { success: false, error: { code: 'MISSING_DATA', message: 'Card ID and photo URL are required' } },
        { status: 400 }
      );
    }

    // Update card in Firestore
    const db = getFirebaseDb();
    const cardRef = doc(db, 'cards', cardId);
    
    // Check if card exists
    const cardDoc = await getDoc(cardRef);
    if (!cardDoc.exists()) {
      return NextResponse.json(
        { success: false, error: { code: 'CARD_NOT_FOUND', message: 'Card not found' } },
        { status: 404 }
      );
    }

    // Update card with photo URL
    await updateDoc(cardRef, {
      photoUrl,
      updatedAt: new Date()
    });

    return NextResponse.json({
      success: true,
      data: { cardId, photoUrl }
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

// Handle Paystack webhooks (optional but recommended for production)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { event, data } = body;

    // Verify webhook signature (in production, you should verify the signature)
    // const signature = request.headers.get('x-paystack-signature');
    
    if (event === 'charge.success') {
      const reference = data.reference;
      const metadata = data.metadata;

      if (metadata && metadata.cardData) {
        // Update card status if it exists
        const db = getFirebaseDb();
        
        // You might want to store the reference in the card document
        // and use it to find and update the card status
        console.log('Webhook received for successful payment:', reference);
      }
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { success: false, error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}