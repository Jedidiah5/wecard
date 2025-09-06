import { collection, doc, setDoc, getDocs } from 'firebase/firestore';
import { getFirebaseDb } from './firebase';
import { Template } from '@/types';

// Sample template data
export const sampleTemplates: Template[] = [
  {
    id: 'classic-birthday',
    name: 'Classic Birthday',
    previewUrl: '/templates/classic-preview.jpg',
    designConfig: {
      backgroundColor: '#FFE4E1',
      textColor: '#8B4513',
      fontFamily: 'Georgia, serif',
      layout: 'centered'
    }
  },
  {
    id: 'modern-celebration',
    name: 'Modern Celebration',
    previewUrl: '/templates/modern-preview.jpg',
    designConfig: {
      backgroundColor: '#F0F8FF',
      textColor: '#4169E1',
      fontFamily: 'Arial, sans-serif',
      layout: 'side-by-side'
    }
  },
  {
    id: 'elegant-wishes',
    name: 'Elegant Wishes',
    previewUrl: '/templates/elegant-preview.jpg',
    designConfig: {
      backgroundColor: '#F5F5DC',
      textColor: '#2F4F4F',
      fontFamily: 'Times New Roman, serif',
      layout: 'overlay'
    }
  },
  {
    id: 'colorful-party',
    name: 'Colorful Party',
    previewUrl: '/templates/colorful-preview.jpg',
    designConfig: {
      backgroundColor: '#FFB6C1',
      textColor: '#FF1493',
      fontFamily: 'Comic Sans MS, cursive',
      layout: 'centered'
    }
  },
  {
    id: 'minimalist-chic',
    name: 'Minimalist Chic',
    previewUrl: '/templates/minimalist-preview.jpg',
    designConfig: {
      backgroundColor: '#FFFFFF',
      textColor: '#333333',
      fontFamily: 'Helvetica, sans-serif',
      layout: 'side-by-side'
    }
  }
];

// Function to seed templates to Firestore
export const seedTemplates = async (): Promise<void> => {
  const db = getFirebaseDb();
  const templatesCollection = collection(db, 'templates');
  
  try {
    for (const template of sampleTemplates) {
      const templateRef = doc(templatesCollection, template.id);
      await setDoc(templateRef, template);
      console.log(`Template ${template.name} seeded successfully`);
    }
    console.log('All templates seeded successfully');
  } catch (error) {
    console.error('Error seeding templates:', error);
    throw error;
  }
};

// Function to get default template
export const getDefaultTemplate = (): Template => {
  return sampleTemplates[0]; // Return classic birthday as default
};

// Function to check if templates exist and seed if needed
export const ensureTemplatesExist = async (): Promise<Template[]> => {
  try {
    // Check if Firebase is configured
    const { isFirebaseConfigured } = await import('./firebase');
    
    if (!isFirebaseConfigured()) {
      console.log('Firebase not configured, using sample templates');
      return sampleTemplates;
    }

    const db = getFirebaseDb();
    const templatesCollection = collection(db, 'templates');
    const existingTemplates = await getDocs(templatesCollection);
    
    // If no templates exist, seed them
    if (existingTemplates.empty) {
      await seedTemplates();
      return sampleTemplates;
    }
    
    // Return existing templates
    return existingTemplates.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Template[];
  } catch (error) {
    console.error('Error ensuring templates exist:', error);
    // Return sample templates as fallback
    return sampleTemplates;
  }
};