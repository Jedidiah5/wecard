'use client';

import React, { useState } from 'react';
import { Button } from './ui/Button';
import { generatePaymentReference, convertToKobo } from '@/lib/paystack';
import { Template } from '@/types';

// Extend Window interface to include PaystackPop
declare global {
  interface Window {
    PaystackPop: {
      setup: (options: PaystackOptions) => {
        openIframe: () => void;
      };
    };
  }
}

interface PaystackOptions {
  key: string;
  email: string;
  amount: number;
  ref: string;
  metadata?: Record<string, any>;
  callback: (response: PaystackCallbackResponse) => void;
  onClose: () => void;
}

interface PaystackCallbackResponse {
  reference: string;
  status: string;
  trans: string;
  transaction: string;
  trxref: string;
}

interface CardData {
  template: Template;
  recipientName: string;
  message: string;
  photoUrl?: string;
}

interface PaymentButtonProps {
  cardData: CardData;
  email: string;
  amount: number; // Amount in Naira
  onPaymentSuccess: (reference: string, cardData: CardData) => void;
  onPaymentError: (error: string) => void;
  disabled?: boolean;
  className?: string;
}

export const PaymentButton: React.FC<PaymentButtonProps> = ({
  cardData,
  email,
  amount,
  onPaymentSuccess,
  onPaymentError,
  disabled = false,
  className = ''
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  // Load Paystack script dynamically
  const loadPaystackScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (window.PaystackPop) {
        setIsScriptLoaded(true);
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.async = true;
      
      script.onload = () => {
        setIsScriptLoaded(true);
        resolve();
      };
      
      script.onerror = () => {
        reject(new Error('Failed to load Paystack script'));
      };

      document.head.appendChild(script);
    });
  };

  // Handle payment initiation with better error handling
  const handlePayment = async () => {
    // Validation checks
    if (!email.trim()) {
      onPaymentError('Email address is required for payment');
      return;
    }

    if (!cardData.recipientName.trim() || !cardData.message.trim()) {
      onPaymentError('Please fill in all required card details');
      return;
    }

    if (!cardData.template) {
      onPaymentError('Please select a card template');
      return;
    }

    setIsProcessing(true);

    try {
      // Load Paystack script if not already loaded
      if (!isScriptLoaded) {
        try {
          await loadPaystackScript();
        } catch (scriptError) {
          throw new Error('Failed to load payment system. Please check your internet connection and try again.');
        }
      }

      // Get Paystack public key from environment
      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
      if (!publicKey) {
        throw new Error('Payment system is not properly configured. Please contact support.');
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        throw new Error('Please enter a valid email address');
      }

      // Generate unique payment reference
      const reference = generatePaymentReference();

      // Convert amount to kobo
      const amountInKobo = convertToKobo(amount);

      // Prepare payment options
      const paymentOptions: PaystackOptions = {
        key: publicKey,
        email: email.trim(),
        amount: amountInKobo,
        ref: reference,
        metadata: {
          cardData: {
            template: cardData.template.id,
            recipientName: cardData.recipientName,
            message: cardData.message,
            photoUrl: cardData.photoUrl || null
          },
          custom_fields: [
            {
              display_name: 'Card Type',
              variable_name: 'card_type',
              value: 'Birthday Card'
            },
            {
              display_name: 'Template',
              variable_name: 'template',
              value: cardData.template.name
            },
            {
              display_name: 'Recipient',
              variable_name: 'recipient',
              value: cardData.recipientName
            }
          ]
        },
        callback: (response: PaystackCallbackResponse) => {
          console.log('Payment successful:', response);
          onPaymentSuccess(response.reference, cardData);
          setIsProcessing(false);
        },
        onClose: () => {
          console.log('Payment popup closed by user');
          setIsProcessing(false);
          // Don't show error when user closes popup intentionally
        }
      };

      // Initialize Paystack popup
      const handler = window.PaystackPop.setup(paymentOptions);
      handler.openIframe();

    } catch (error) {
      console.error('Payment initialization error:', error);
      let errorMessage = 'Failed to initialize payment';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      onPaymentError(errorMessage);
      setIsProcessing(false);
    }
  };

  return (
    <Button
      onClick={handlePayment}
      disabled={disabled || isProcessing}
      className={`${className} ${isProcessing ? 'opacity-75 cursor-not-allowed' : ''} touch-manipulation min-h-[44px]`}
    >
      {isProcessing ? (
        <div className="flex items-center justify-center space-x-2">
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm sm:text-base">Processing...</span>
        </div>
      ) : (
        <span className="text-sm sm:text-base">{`Pay ₦${amount.toLocaleString()} - Create Card`}</span>
      )}
    </Button>
  );
};