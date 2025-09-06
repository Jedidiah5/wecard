import { getCard } from './firestore';

/**
 * Generate a unique card ID
 * Uses crypto.randomUUID and shortens it for URL-safe unique identifiers
 */
export const generateCardId = (): string => {
  // Generate a UUID and take first 12 characters, replace hyphens with underscores
  return crypto.randomUUID().replace(/-/g, '').substring(0, 12);
};

/**
 * Validate card ID format
 */
export const isValidCardId = (cardId: string): boolean => {
  // Check if cardId is a valid format (alphanumeric, 12 characters)
  return /^[A-Za-z0-9]{12}$/.test(cardId);
};

/**
 * Check if a card exists and is accessible (paid)
 */
export const isCardAccessible = async (cardId: string): Promise<{
  exists: boolean;
  accessible: boolean;
  card?: any;
}> => {
  try {
    const card = await getCard(cardId);
    
    if (!card) {
      return { exists: false, accessible: false };
    }
    
    return {
      exists: true,
      accessible: card.paid,
      card
    };
  } catch (error) {
    console.error('Error checking card accessibility:', error);
    return { exists: false, accessible: false };
  }
};

/**
 * Generate shareable card URL
 */
export const generateCardUrl = (cardId: string, baseUrl?: string): string => {
  const base = baseUrl || process.env.NEXT_PUBLIC_BASE_URL || '';
  return `${base}/card/${cardId}`;
};

/**
 * Extract card ID from URL
 */
export const extractCardIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/card\/([A-Za-z0-9]{12})/);
  return match ? match[1] : null;
};