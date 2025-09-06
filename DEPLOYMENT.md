# WeCard Deployment Guide

This guide covers deployment options and configuration for the WeCard birthday card application.

## Prerequisites

1. **Environment Configuration**: Ensure all required environment variables are set
2. **Firebase Project**: Set up Firebase project with Firestore and Storage
3. **Paystack Account**: Configure Paystack for payment processing
4. **Domain**: (Production only) Configure your domain and SSL certificates

## Environment Setup

### Development Environment

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your development configuration:
   ```bash
   # Firebase (Development)
   NEXT_PUBLIC_FIREBASE_API_KEY=your_dev_api_key
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_dev_project_id
   # ... other Firebase config

   # Paystack (Test Mode)
   NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_your_test_key
   PAYSTACK_SECRET_KEY=sk_test_your_test_secret
   ```

3. Validate your environment:
   ```bash
   npm run env:check
   ```

### Production Environment

1. Copy the production example:
   ```bash
   cp .env.production.example .env.production
   ```

2. Configure production settings:
   ```bash
   # Firebase (Production)
   NEXT_PUBLIC_FIREBASE_API_KEY=your_prod_api_key
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_prod_project_id
   # ... other Firebase config

   # Paystack (Live Mode)
   NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_your_live_key
   PAYSTACK_SECRET_KEY=sk_live_your_live_secret

   # Production App Settings
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   NEXTAUTH_SECRET=your_secure_32_char_secret
   ```

## Deployment Options

### 1. Vercel (Recommended)

Vercel provides seamless Next.js deployment with automatic builds and deployments.

#### Setup:

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   npm run deploy:vercel
   ```

3. Configure environment variables in Vercel dashboard:
   - Go to your project settings
   - Add all production environment variables
   - Ensure `NODE_ENV=production`

#### Configuration:

The `vercel.json` file is already configured with:
- Security headers
- Function timeouts
- Redirects for health checks

### 2. Netlify

#### Setup:

1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Deploy:
   ```bash
   npm run deploy:netlify
   ```

3. Configure environment variables in Netlify dashboard

#### Configuration:

The `netlify.toml` file includes:
- Build commands
- Security headers
- Redirects and rewrites

### 3. Docker Deployment

For containerized deployment on any platform supporting Docker.

#### Build and Run:

1. Build the Docker image:
   ```bash
   docker build -t wecard-app .
   ```

2. Run with Docker Compose:
   ```bash
   docker-compose up -d
   ```

#### Configuration:

- `Dockerfile`: Multi-stage build for optimized production image
- `docker-compose.yml`: Complete stack with optional nginx reverse proxy
- Health checks included for container monitoring

### 4. Traditional VPS/Server

#### Prerequisites:

- Node.js 18+ installed
- PM2 for process management
- Nginx for reverse proxy (recommended)

#### Setup:

1. Clone and install:
   ```bash
   git clone <your-repo>
   cd wecard-birthday-app
   npm ci --only=production
   ```

2. Build the application:
   ```bash
   npm run build:production
   ```

3. Start with PM2:
   ```bash
   npm install -g pm2
   pm2 start npm --name "wecard" -- start
   pm2 save
   pm2 startup
   ```

## Security Configuration

### Environment Variables Security

- **Never commit** `.env.local` or `.env.production` files
- Use secure secrets for `NEXTAUTH_SECRET` (32+ characters)
- Ensure Paystack keys match your environment (test vs live)
- Use HTTPS URLs in production

### Security Headers

All deployment configurations include security headers:
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

### Firebase Security

1. Configure Firestore security rules:
   ```javascript
   // firestore.rules
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /cards/{cardId} {
         allow read: if resource.data.paid == true;
         allow write: if request.auth != null;
       }
     }
   }
   ```

2. Configure Storage security rules:
   ```javascript
   // storage.rules
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /cards/{cardId}/{allPaths=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

## Monitoring and Health Checks

### Health Endpoint

The application includes a health check endpoint at `/api/health` that monitors:
- Environment configuration
- Firebase connectivity
- Paystack configuration
- Application status

### Monitoring Commands

```bash
# Check application health
npm run health-check

# Validate environment
npm run env:validate

# Run all pre-deployment checks
npm run prebuild
```

### Logging

Configure logging based on your deployment platform:

- **Vercel**: Logs available in dashboard
- **Netlify**: Function logs in dashboard  
- **Docker**: Logs to stdout, configure log drivers as needed
- **VPS**: Use PM2 logs or configure custom logging

## Performance Optimization

### Build Optimization

The application is configured for optimal production builds:

- **Bundle Analysis**: Run `npm run analyze` to analyze bundle size
- **Image Optimization**: Next.js automatic image optimization enabled
- **Static Generation**: Pages are statically generated where possible
- **Code Splitting**: Automatic code splitting for optimal loading

### Caching Strategy

- **Static Assets**: Cached with long TTL
- **API Routes**: Implement appropriate caching headers
- **Database**: Use Firebase caching where appropriate

## Troubleshooting

### Common Issues

1. **Environment Variables Not Loading**:
   ```bash
   npm run env:check
   ```

2. **Build Failures**:
   ```bash
   npm run type-check
   npm run lint
   ```

3. **Firebase Connection Issues**:
   - Verify project ID and API keys
   - Check Firebase project permissions
   - Ensure Firestore is enabled

4. **Paystack Payment Issues**:
   - Verify test vs live keys match environment
   - Check webhook configurations
   - Validate API key permissions

### Debug Mode

Enable debug mode in development:
```bash
NEXT_PUBLIC_DEBUG_MODE=true npm run dev
```

### Support

For deployment issues:
1. Check the health endpoint: `https://your-domain.com/api/health`
2. Review deployment logs
3. Validate environment configuration
4. Check external service connectivity

## Post-Deployment Checklist

- [ ] Environment variables configured correctly
- [ ] Health check endpoint responding
- [ ] Firebase connection working
- [ ] Paystack payments functional
- [ ] SSL certificate installed (production)
- [ ] Domain configured correctly
- [ ] Security headers active
- [ ] Monitoring/logging configured
- [ ] Backup strategy implemented