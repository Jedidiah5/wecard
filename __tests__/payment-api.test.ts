/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { POST } from '@/app/api/payment/route';

// Mock Firebase
jest.mock('@/lib/firebase', () => ({
  getFirebaseDb: jest.fn(() => ({
    collection: jest.fn(),
    addDoc: jest.fn(() => Promise.resolve({ id: 'test-card-id' }))
  }))
}));

// Mock Paystack
jest.mock('@/lib/paystack', () => ({
  verifyPayment: jest.fn()
}));

import { verifyPayment } from '@/lib/paystack';

describe('/api/payment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST', () => {
    it('should return error when reference is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: JSON.stringify({ cardData: {} })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error.code).toBe('MISSING_REFERENCE');
    });

    it('should return error when cardData is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: JSON.stringify({ reference: 'test-ref' })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error.code).toBe('MISSING_CARD_DATA');
    });

    it('should return error when payment verification fails', async () => {
      (verifyPayment as jest.Mock).mockResolvedValue({
        status: false,
        message: 'Payment not found'
      });

      const request = new NextRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: JSON.stringify({
          reference: 'test-ref',
          cardData: {
            template: 'template-1',
            recipientName: 'John Doe',
            message: 'Happy Birthday!'
          }
        })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error.code).toBe('PAYMENT_VERIFICATION_FAILED');
    });

    it('should return error when payment status is not successful', async () => {
      (verifyPayment as jest.Mock).mockResolvedValue({
        status: true,
        data: {
          status: 'failed',
          amount: 50000
        }
      });

      const request = new NextRequest('http://localhost:3000/api/payment', {
        method: 'POST',
        body: JSON.stringify({
          reference: 'test-ref',
          cardData: {
            template: 'template-1',
            recipientName: 'John Doe',
            message: 'Happy Birthday!'
          }
        })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error.code).toBe('PAYMENT_NOT_SUCCESSFUL');
    });
  });
});