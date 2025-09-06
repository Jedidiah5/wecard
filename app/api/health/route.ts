import { NextResponse } from 'next/server';
import { getEnvironmentConfig, validateEnvironment } from '@/lib/env-config';

export async function GET() {
  try {
    const validation = validateEnvironment();
    const config = getEnvironmentConfig();
    
    // Basic health checks
    const health = {
      status: validation.isValid ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
      version: process.env.npm_package_version || '1.0.0',
      services: {
        firebase: {
          configured: !!(config.firebase.projectId && config.firebase.apiKey),
          projectId: config.firebase.projectId || 'not-configured',
        },
        paystack: {
          configured: !!(config.paystack.publicKey && config.paystack.secretKey),
          mode: config.paystack.publicKey?.includes('test') ? 'test' : 'live',
        },
      },
      features: {
        debugMode: config.features.debugMode,
        analytics: config.features.enableAnalytics,
      },
      validation: {
        isValid: validation.isValid,
        missingVars: validation.missingVars,
      }
    };

    const statusCode = validation.isValid ? 200 : 503;
    return NextResponse.json(health, { status: statusCode });
  } catch (error) {
    return NextResponse.json(
      { 
        status: 'unhealthy', 
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      }, 
      { status: 500 }
    );
  }
}