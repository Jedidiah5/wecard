#!/usr/bin/env node

/**
 * Environment Variables Checker
 * Validates that all required environment variables are set before build/deployment
 */

const fs = require('fs');
const path = require('path');

// Color codes for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Required environment variables by environment
const REQUIRED_VARS = {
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
  ]
};

// Security checks for sensitive variables
const SECURITY_CHECKS = {
  'PAYSTACK_SECRET_KEY': {
    pattern: /^sk_(test|live)_[a-zA-Z0-9]+$/,
    message: 'Paystack secret key should start with sk_test_ or sk_live_'
  },
  'NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY': {
    pattern: /^pk_(test|live)_[a-zA-Z0-9]+$/,
    message: 'Paystack public key should start with pk_test_ or pk_live_'
  },
  'NEXTAUTH_SECRET': {
    minLength: 32,
    message: 'NextAuth secret should be at least 32 characters long'
  }
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkEnvironmentFile() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const envFile = nodeEnv === 'production' ? '.env.production' : '.env.local';
  
  if (!fs.existsSync(envFile)) {
    log(`⚠️  Environment file ${envFile} not found`, 'yellow');
    log(`   Create it from ${envFile === '.env.production' ? '.env.production.example' : '.env.example'}`, 'yellow');
    return false;
  }
  
  log(`✅ Environment file ${envFile} found`, 'green');
  return true;
}

function validateEnvironmentVariables() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const requiredVars = REQUIRED_VARS[nodeEnv] || REQUIRED_VARS.development;
  
  log(`\n${colors.bold}Checking environment variables for ${nodeEnv}...${colors.reset}`);
  
  const missingVars = [];
  const invalidVars = [];
  
  // Check required variables
  requiredVars.forEach(varName => {
    const value = process.env[varName];
    
    if (!value) {
      missingVars.push(varName);
      return;
    }
    
    // Security validation
    const securityCheck = SECURITY_CHECKS[varName];
    if (securityCheck) {
      if (securityCheck.pattern && !securityCheck.pattern.test(value)) {
        invalidVars.push({ varName, message: securityCheck.message });
      }
      
      if (securityCheck.minLength && value.length < securityCheck.minLength) {
        invalidVars.push({ varName, message: securityCheck.message });
      }
    }
    
    log(`✅ ${varName}`, 'green');
  });
  
  // Report missing variables
  if (missingVars.length > 0) {
    log(`\n${colors.red}${colors.bold}❌ Missing required environment variables:${colors.reset}`, 'red');
    missingVars.forEach(varName => {
      log(`   - ${varName}`, 'red');
    });
  }
  
  // Report invalid variables
  if (invalidVars.length > 0) {
    log(`\n${colors.yellow}${colors.bold}⚠️  Invalid environment variables:${colors.reset}`, 'yellow');
    invalidVars.forEach(({ varName, message }) => {
      log(`   - ${varName}: ${message}`, 'yellow');
    });
  }
  
  return missingVars.length === 0 && invalidVars.length === 0;
}

function checkProductionSecurity() {
  if (process.env.NODE_ENV !== 'production') {
    return true;
  }
  
  log(`\n${colors.bold}Checking production security...${colors.reset}`);
  
  const issues = [];
  
  // Check for test keys in production
  if (process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY?.includes('test')) {
    issues.push('Using test Paystack public key in production');
  }
  
  if (process.env.PAYSTACK_SECRET_KEY?.includes('test')) {
    issues.push('Using test Paystack secret key in production');
  }
  
  // Check HTTPS
  if (process.env.NEXT_PUBLIC_APP_URL && !process.env.NEXT_PUBLIC_APP_URL.startsWith('https://')) {
    issues.push('App URL should use HTTPS in production');
  }
  
  if (issues.length > 0) {
    log(`\n${colors.red}${colors.bold}🚨 Production security issues:${colors.reset}`, 'red');
    issues.forEach(issue => {
      log(`   - ${issue}`, 'red');
    });
    return false;
  }
  
  log('✅ Production security checks passed', 'green');
  return true;
}

function main() {
  log(`${colors.bold}🔍 WeCard Environment Checker${colors.reset}`, 'blue');
  log(`Environment: ${process.env.NODE_ENV || 'development'}`, 'blue');
  
  const envFileExists = checkEnvironmentFile();
  const varsValid = validateEnvironmentVariables();
  const securityValid = checkProductionSecurity();
  
  const allValid = envFileExists && varsValid && securityValid;
  
  if (allValid) {
    log(`\n${colors.green}${colors.bold}✅ All environment checks passed!${colors.reset}`, 'green');
    process.exit(0);
  } else {
    log(`\n${colors.red}${colors.bold}❌ Environment validation failed!${colors.reset}`, 'red');
    log('Please fix the issues above before proceeding.', 'red');
    process.exit(1);
  }
}

// Run the checker
main();