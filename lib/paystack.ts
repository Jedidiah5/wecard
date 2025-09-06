// Paystack configuration and utilities
import { getEnvironmentConfig } from './env-config';

export interface PaystackConfig {
  publicKey: string;
  secretKey: string;
}

export interface PaystackPaymentData {
  email: string;
  amount: number; // Amount in kobo (Nigerian currency subunit)
  reference: string;
  callback_url?: string;
  metadata?: Record<string, any>;
}

export interface PaystackResponse {
  status: boolean;
  message: string;
  data?: any;
}

// Get Paystack configuration from environment variables
export const getPaystackConfig = (): PaystackConfig => {
  const config = getEnvironmentConfig();
  
  if (!config.paystack.publicKey) {
    throw new Error('NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY is not configured');
  }

  if (!config.paystack.secretKey) {
    throw new Error('PAYSTACK_SECRET_KEY is not configured');
  }

  return {
    publicKey: config.paystack.publicKey,
    secretKey: config.paystack.secretKey
  };
};

// Validate Paystack configuration
export const validatePaystackConfig = (): boolean => {
  try {
    getPaystackConfig();
    return true;
  } catch {
    return false;
  }
};

// Generate unique payment reference
export const generatePaymentReference = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `wecard_${timestamp}_${random}`;
};

// Convert amount to kobo (Paystack uses kobo as the smallest unit)
export const convertToKobo = (nairaAmount: number): number => {
  return Math.round(nairaAmount * 100);
};

// Convert amount from kobo to naira
export const convertFromKobo = (koboAmount: number): number => {
  return koboAmount / 100;
};

// Verify payment with Paystack API
export const verifyPayment = async (reference: string): Promise<PaystackResponse> => {
  const config = getPaystackConfig();
  
  try {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${config.secretKey}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error verifying payment:', error);
    throw new Error('Failed to verify payment');
  }
};

// Initialize Paystack payment
export const initializePayment = async (paymentData: PaystackPaymentData): Promise<PaystackResponse> => {
  const config = getPaystackConfig();
  
  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error initializing payment:', error);
    throw new Error('Failed to initialize payment');
  }
};