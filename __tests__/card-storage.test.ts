import { generateCardId, isValidCardId } from '@/lib/card-utils';

// Mock crypto for consistent testing
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: jest.fn(() => '12345678-1234-1234-1234-123456789abc'),
  },
});

describe('Card Storage and Retrieval', () => {
  describe('Card ID Generation', () => {
    test('should generate valid card IDs', () => {
      const cardId = generateCardId();
      expect(cardId).toBeDefined();
      expect(typeof cardId).toBe('string');
      expect(cardId.length).toBe(12);
      expect(isValidCardId(cardId)).toBe(true);
    });

    test('should generate consistent format', () => {
      const cardId = generateCardId();
      // Should be 12 characters from UUID without hyphens
      expect(cardId).toBe('123456781234'); // Based on our mocked UUID
    });

    test('should validate card ID format correctly', () => {
      expect(isValidCardId('abcd1234EFGH')).toBe(true);
      expect(isValidCardId('123456789abc')).toBe(true);
      expect(isValidCardId('short')).toBe(false);
      expect(isValidCardId('toolongcardid123')).toBe(false);
      expect(isValidCardId('invalid@char!')).toBe(false);
      expect(isValidCardId('abc_-123EFGH')).toBe(false); // No special chars allowed
    });
  });

  describe('Card URL Generation', () => {
    test('should generate proper card URLs', () => {
      const { generateCardUrl } = require('@/lib/card-utils');
      const cardId = 'abc123def456';
      const url = generateCardUrl(cardId, 'https://example.com');
      expect(url).toBe('https://example.com/card/abc123def456');
    });

    test('should extract card ID from URL', () => {
      const { extractCardIdFromUrl } = require('@/lib/card-utils');
      const url = 'https://example.com/card/abc123def456';
      const cardId = extractCardIdFromUrl(url);
      expect(cardId).toBe('abc123def456');
    });

    test('should return null for invalid URL', () => {
      const { extractCardIdFromUrl } = require('@/lib/card-utils');
      const url = 'https://example.com/invalid/path';
      const cardId = extractCardIdFromUrl(url);
      expect(cardId).toBeNull();
    });
  });
});