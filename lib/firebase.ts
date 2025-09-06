import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getFirebaseConfig, validateFirebaseConfig } from './firebase-config';
import { getEnvironmentConfig } from './env-config';

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

// Initialize Firebase (works with dummy config for demo mode)
const initializeFirebase = () => {
  try {
    const firebaseConfig = getFirebaseConfig();
    
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }

    // Only initialize Firestore/Storage if we have a real config
    if (validateFirebaseConfig()) {
      db = getFirestore(app);
      storage = getStorage(app);
    } else {
      console.warn('Firebase running in demo mode. Database operations will be mocked.');
    }
    
    return app;
  } catch (error) {
    console.error('Firebase initialization failed:', error);
    return null;
  }
};

// Lazy initialization
export const getFirebaseApp = (): FirebaseApp | null => {
  if (!app) {
    app = initializeFirebase();
  }
  return app;
};

export const getFirebaseDb = (): Firestore => {
  if (!db) {
    const firebaseApp = getFirebaseApp();
    if (!firebaseApp || !validateFirebaseConfig()) {
      throw new Error('Firebase is not initialized. Please check your configuration.');
    }
    db = getFirestore(firebaseApp);
  }
  return db;
};

export const getFirebaseStorage = (): FirebaseStorage => {
  if (!storage) {
    const firebaseApp = getFirebaseApp();
    if (!firebaseApp || !validateFirebaseConfig()) {
      throw new Error('Firebase is not initialized. Please check your configuration.');
    }
    storage = getStorage(firebaseApp);
  }
  return storage;
};

// Helper function to check if Firebase is properly configured
export const isFirebaseConfigured = (): boolean => {
  return validateFirebaseConfig();
};

// Export for backward compatibility
export { db, storage };
export default app;