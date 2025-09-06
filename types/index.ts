// Core data types for WeCard application

export interface Card {
  id: string;
  template: string;
  recipientName: string;
  message: string;
  photoUrl?: string;
  paid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Template {
  id: string;
  name: string;
  previewUrl: string;
  designConfig: {
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
    layout: 'centered' | 'side-by-side' | 'overlay';
  };
}

export interface PaymentData {
  amount: number;
  email: string;
  cardData: Omit<Card, 'id' | 'paid' | 'createdAt' | 'updatedAt'>;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}