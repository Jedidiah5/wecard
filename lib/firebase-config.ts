// Firebase configuration validation utility

export const validateFirebaseConfig = (): boolean => {
  const requiredEnvVars = [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
    'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
    'NEXT_PUBLIC_FIREBASE_APP_ID',
  ];

  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName]
  );

  if (missingVars.length > 0) {
    console.error('Missing Firebase environment variables:', missingVars);
    return false;
  }

  return true;
};

export const getFirebaseConfig = () => {
  // Return dummy config when Firebase is not configured (development/demo mode)
  if (!validateFirebaseConfig()) {
    console.warn('Firebase not configured. Using dummy configuration for development.');
    return {
      apiKey: 'dummy-api-key',
      authDomain: 'dummy-auth-domain.firebaseapp.com',
      projectId: 'dummy-project-id',
      storageBucket: 'dummy-project-id.appspot.com',
      messagingSenderId: '123456789',
      appId: '1:123456789:web:dummy-app-id',
    };
  }

  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
  };
};