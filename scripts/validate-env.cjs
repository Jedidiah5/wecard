#!/usr/bin/env node

/**
 * Post-build Environment Validation
 * Validates environment configuration after build completion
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

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function validateBuildOutput() {
  log(`${colors.bold}🔍 Validating build output...${colors.reset}`, 'blue');
  
  const buildDir = '.next';
  const requiredFiles = [
    '.next/BUILD_ID',
    '.next/static',
    '.next/server',
  ];
  
  const missingFiles = requiredFiles.filter(file => !fs.existsSync(file));
  
  if (missingFiles.length > 0) {
    log(`❌ Missing build files:`, 'red');
    missingFiles.forEach(file => log(`   - ${file}`, 'red'));
    return false;
  }
  
  log('✅ Build output validation passed', 'green');
  return true;
}

function validateEnvironmentIntegrity() {
  log(`\n${colors.bold}🔍 Validating environment integrity...${colors.reset}`, 'blue');
  
  const nodeEnv = process.env.NODE_ENV || 'development';
  
  // Check Firebase configuration
  const firebaseVars = [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  ];
  
  const firebaseConfigured = firebaseVars.every(varName => process.env[varName]);
  
  if (!firebaseConfigured) {
    log('⚠️  Firebase not fully configured - some features may not work', 'yellow');
  } else {
    log('✅ Firebase configuration validated', 'green');
  }
  
  // Check Paystack configuration
  const paystackVars = [
    'NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY',
    'PAYSTACK_SECRET_KEY',
  ];
  
  const paystackConfigured = paystackVars.every(varName => process.env[varName]);
  
  if (!paystackConfigured) {
    log('⚠️  Paystack not fully configured - payments will not work', 'yellow');
  } else {
    log('✅ Paystack configuration validated', 'green');
  }
  
  return true;
}

function generateDeploymentReport() {
  log(`\n${colors.bold}📋 Generating deployment report...${colors.reset}`, 'blue');
  
  const report = {
    timestamp: new Date().toISOString(),
    nodeEnv: process.env.NODE_ENV || 'development',
    buildId: fs.existsSync('.next/BUILD_ID') ? fs.readFileSync('.next/BUILD_ID', 'utf8').trim() : 'unknown',
    environment: {
      firebase: {
        configured: !!(process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'not-configured',
      },
      paystack: {
        configured: !!(process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY && process.env.PAYSTACK_SECRET_KEY),
        mode: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY?.includes('test') ? 'test' : 'live',
      },
      app: {
        url: process.env.NEXT_PUBLIC_APP_URL || 'not-configured',
        name: process.env.NEXT_PUBLIC_APP_NAME || 'WeCard',
        debugMode: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
      }
    }
  };
  
  // Write report to file
  fs.writeFileSync('.next/deployment-report.json', JSON.stringify(report, null, 2));
  
  log('✅ Deployment report generated at .next/deployment-report.json', 'green');
  
  // Display summary
  log(`\n${colors.bold}📊 Deployment Summary:${colors.reset}`, 'blue');
  log(`   Environment: ${report.nodeEnv}`, 'blue');
  log(`   Build ID: ${report.buildId}`, 'blue');
  log(`   Firebase: ${report.environment.firebase.configured ? '✅ Configured' : '❌ Not configured'}`, 
      report.environment.firebase.configured ? 'green' : 'red');
  log(`   Paystack: ${report.environment.paystack.configured ? '✅ Configured' : '❌ Not configured'} (${report.environment.paystack.mode})`, 
      report.environment.paystack.configured ? 'green' : 'red');
  log(`   App URL: ${report.environment.app.url}`, 'blue');
  
  return true;
}

function main() {
  log(`${colors.bold}🔍 WeCard Post-Build Validator${colors.reset}`, 'blue');
  
  const buildValid = validateBuildOutput();
  const envValid = validateEnvironmentIntegrity();
  const reportGenerated = generateDeploymentReport();
  
  if (buildValid && envValid && reportGenerated) {
    log(`\n${colors.green}${colors.bold}✅ Post-build validation completed successfully!${colors.reset}`, 'green');
    process.exit(0);
  } else {
    log(`\n${colors.red}${colors.bold}❌ Post-build validation failed!${colors.reset}`, 'red');
    process.exit(1);
  }
}

// Run the validator
main();