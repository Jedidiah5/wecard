#!/usr/bin/env node

/**
 * Application Health Check
 * Validates that the application is running correctly
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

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

function makeRequest(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const client = parsedUrl.protocol === 'https:' ? https : http;
    
    const req = client.get(url, { timeout }, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data,
        });
      });
    });
    
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function checkEndpoint(name, url, expectedStatus = 200) {
  try {
    log(`Checking ${name}...`, 'blue');
    const response = await makeRequest(url);
    
    if (response.statusCode === expectedStatus) {
      log(`✅ ${name} - OK (${response.statusCode})`, 'green');
      return true;
    } else {
      log(`❌ ${name} - Unexpected status: ${response.statusCode}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ ${name} - Error: ${error.message}`, 'red');
    return false;
  }
}

async function checkHealthEndpoints() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  
  log(`${colors.bold}🏥 Health Check for ${baseUrl}${colors.reset}`, 'blue');
  
  const checks = [
    { name: 'Homepage', url: `${baseUrl}/`, status: 200 },
    { name: 'Design Page', url: `${baseUrl}/design`, status: 200 },
    { name: 'API Health', url: `${baseUrl}/api/health`, status: 200 },
  ];
  
  const results = [];
  
  for (const check of checks) {
    const result = await checkEndpoint(check.name, check.url, check.status);
    results.push(result);
  }
  
  return results.every(result => result);
}

async function checkExternalServices() {
  log(`\n${colors.bold}🌐 External Services Check${colors.reset}`, 'blue');
  
  const services = [
    { name: 'Firebase', url: 'https://firebase.googleapis.com/' },
    { name: 'Paystack API', url: 'https://api.paystack.co/' },
  ];
  
  const results = [];
  
  for (const service of services) {
    const result = await checkEndpoint(service.name, service.url);
    results.push(result);
  }
  
  return results.every(result => result);
}

function checkEnvironmentHealth() {
  log(`\n${colors.bold}⚙️  Environment Health Check${colors.reset}`, 'blue');
  
  const nodeEnv = process.env.NODE_ENV || 'development';
  log(`Environment: ${nodeEnv}`, 'blue');
  
  // Check critical environment variables
  const criticalVars = [
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY',
  ];
  
  const missingVars = criticalVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    log(`❌ Missing critical environment variables:`, 'red');
    missingVars.forEach(varName => log(`   - ${varName}`, 'red'));
    return false;
  }
  
  log('✅ Environment variables check passed', 'green');
  
  // Check for development vs production consistency
  if (nodeEnv === 'production') {
    const prodIssues = [];
    
    if (process.env.NEXT_PUBLIC_DEBUG_MODE === 'true') {
      prodIssues.push('Debug mode is enabled in production');
    }
    
    if (process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY?.includes('test')) {
      prodIssues.push('Using test Paystack keys in production');
    }
    
    if (prodIssues.length > 0) {
      log(`⚠️  Production environment issues:`, 'yellow');
      prodIssues.forEach(issue => log(`   - ${issue}`, 'yellow'));
    }
  }
  
  return true;
}

async function main() {
  log(`${colors.bold}🔍 WeCard Health Check${colors.reset}`, 'blue');
  
  const envHealthy = checkEnvironmentHealth();
  const appHealthy = await checkHealthEndpoints();
  const servicesHealthy = await checkExternalServices();
  
  const overallHealthy = envHealthy && appHealthy && servicesHealthy;
  
  log(`\n${colors.bold}📊 Health Check Summary:${colors.reset}`, 'blue');
  log(`   Environment: ${envHealthy ? '✅ Healthy' : '❌ Issues detected'}`, envHealthy ? 'green' : 'red');
  log(`   Application: ${appHealthy ? '✅ Healthy' : '❌ Issues detected'}`, appHealthy ? 'green' : 'red');
  log(`   External Services: ${servicesHealthy ? '✅ Healthy' : '❌ Issues detected'}`, servicesHealthy ? 'green' : 'red');
  
  if (overallHealthy) {
    log(`\n${colors.green}${colors.bold}✅ All health checks passed!${colors.reset}`, 'green');
    process.exit(0);
  } else {
    log(`\n${colors.red}${colors.bold}❌ Health check failed!${colors.reset}`, 'red');
    process.exit(1);
  }
}

// Run the health check
if (require.main === module) {
  main();
}

module.exports = { checkHealthEndpoints, checkExternalServices, checkEnvironmentHealth };