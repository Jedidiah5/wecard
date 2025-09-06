// Environment configuration validation and utilities

export interface EnvironmentConfig {
  nodeEnv: 'development' | 'production' | 'test';
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
  paystack: {
    publicKey: string;
    secretKey: string;
  };
  app: {
    url: string;
    name: string;
    cardPrice: number;
  };
  security: {
    nextAuthSecret: string;
    nextAuthUrl: string;
  };
  features: {
    debugMode: boolean;
    enableAnalytics: boolean;
  };
}

// Required environment variables
const REQUIRED_ENV_VARS = {
  development: [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
    'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
    'NEXT_PUBLIC_FIREBASE_APP_ID',
    'NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY',
    'PAYSTACK_SECRET_KEY',
  ],
  production: [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
    'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
    'NEXT_PUBLIC_FIREBASE_APP_ID',
    'NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY',
    'PAYSTACK_SECRET_KEY',
    'NEXTAUTH_SECRET',
    'NEXT_PUBLIC_APP_URL',
  ],
  test: [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  ],
};

// Validate environment variables
export const validateEnvironment = (): { isValid: boolean; missingVars: string[] } => {
  const nodeEnv = (process.env.NODE_ENV || 'development') as keyof typeof REQUIRED_ENV_VARS;
  const requiredVars = REQUIRED_ENV_VARS[nodeEnv] || REQUIRED_ENV_VARS.development;
  
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  return {
    isValid: missingVars.length === 0,
    missingVars,
  };
};

// Get environment configuration
export const getEnvironmentConfig = (): EnvironmentConfig => {
  const validation = validateEnvironment();
  
  if (!validation.isValid) {
    console.error('Missing required environment variables:', validation.missingVars);
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Missing required environment variables: ${validation.missingVars.join(', ')}`);
    }
  }

  return {
    nodeEnv: (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test',
    firebase: {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
    },
    paystack: {
      publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
      secretKey: process.env.PAYSTACK_SECRET_KEY || '',
    },
    app: {
      url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      name: process.env.NEXT_PUBLIC_APP_NAME || 'WeCard',
      cardPrice: parseInt(process.env.NEXT_PUBLIC_CARD_PRICE || '500', 10),
    },
    security: {
      nextAuthSecret: process.env.NEXTAUTH_SECRET || '',
      nextAuthUrl: process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    },
    features: {
      debugMode: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
      enableAnalytics: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true',
    },
  };
};

// Check if running in production
export const isProduction = (): boolean => {
  return process.env.NODE_ENV === 'production';
};

// Check if running in development
export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development';
};

// Check if running in test environment
export const isTest = (): boolean => {
  return process.env.NODE_ENV === 'test';
};

// Get safe environment info for client-side logging
export const getSafeEnvInfo = () => {
  return {
    nodeEnv: process.env.NODE_ENV,
    appName: process.env.NEXT_PUBLIC_APP_NAME,
    appUrl: process.env.NEXT_PUBLIC_APP_URL,
    debugMode: process.env.NEXT_PUBLIC_DEBUG_MODE,
    enableAnalytics: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS,
  };
};