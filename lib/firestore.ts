import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  getDocs,
  Timestamp 
} from 'firebase/firestore';
import { getFirebaseDb } from './firebase';
import { generateCardId } from './card-utils';
import { Card, Template } from '@/types';

// Collection references - lazy initialization
const getCardsCollection = () => collection(getFirebaseDb(), 'cards');
const getTemplatesCollection = () => collection(getFirebaseDb(), 'templates');

// Card operations
export const createCard = async (cardData: Omit<Card, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const cardsCollection = getCardsCollection();
  const cardId = generateCardId();
  const cardRef = doc(cardsCollection, cardId);
  const now = new Date();
  
  const card: Card = {
    ...cardData,
    id: cardId,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(cardRef, {
    ...card,
    createdAt: Timestamp.fromDate(card.createdAt),
    updatedAt: Timestamp.fromDate(card.updatedAt),
  });

  return cardId;
};

export const getCard = async (cardId: string): Promise<Card | null> => {
  const cardsCollection = getCardsCollection();
  const cardRef = doc(cardsCollection, cardId);
  const cardSnap = await getDoc(cardRef);

  if (!cardSnap.exists()) {
    return null;
  }

  const data = cardSnap.data();
  return {
    ...data,
    id: cardSnap.id,
    createdAt: data.createdAt.toDate(),
    updatedAt: data.updatedAt.toDate(),
  } as Card;
};

export const updateCardPaymentStatus = async (cardId: string, paid: boolean): Promise<void> => {
  const cardsCollection = getCardsCollection();
  const cardRef = doc(cardsCollection, cardId);
  await updateDoc(cardRef, {
    paid,
    updatedAt: Timestamp.fromDate(new Date()),
  });
};

export const updateCard = async (cardId: string, updates: Partial<Omit<Card, 'id' | 'createdAt'>>): Promise<void> => {
  const cardsCollection = getCardsCollection();
  const cardRef = doc(cardsCollection, cardId);
  
  const updateData: any = {
    ...updates,
    updatedAt: Timestamp.fromDate(new Date()),
  };

  await updateDoc(cardRef, updateData);
};

// Template operations
export const getTemplates = async (): Promise<Template[]> => {
  const templatesCollection = getTemplatesCollection();
  const templatesSnap = await getDocs(templatesCollection);
  return templatesSnap.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Template[];
};

export const createTemplate = async (template: Template): Promise<void> => {
  const templatesCollection = getTemplatesCollection();
  const templateRef = doc(templatesCollection, template.id);
  await setDoc(templateRef, template);
};

export const getTemplate = async (templateId: string): Promise<Template | null> => {
  const templatesCollection = getTemplatesCollection();
  const templateRef = doc(templatesCollection, templateId);
  const templateSnap = await getDoc(templateRef);

  if (!templateSnap.exists()) {
    return null;
  }

  return {
    id: templateSnap.id,
    ...templateSnap.data(),
  } as Template;
};

// Utility function to check if card is paid and accessible
export const isCardAccessible = async (cardId: string): Promise<boolean> => {
  const card = await getCard(cardId);
  return card !== null && card.paid === true;
};