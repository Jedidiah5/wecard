# Firebase Setup Instructions

## Prerequisites
- Node.js and npm installed
- Firebase CLI installed (`npm install -g firebase-tools`)

## Firebase Project Setup

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Create a project"
   - Enter project name (e.g., "wecard-birthday-app")
   - Enable Google Analytics (optional)

2. **Enable Firestore Database**
   - In Firebase Console, go to "Firestore Database"
   - Click "Create database"
   - Choose "Start in test mode" (we'll apply security rules later)
   - Select a location for your database

3. **Enable Firebase Storage**
   - In Firebase Console, go to "Storage"
   - Click "Get started"
   - Choose "Start in test mode"
   - Select a location for your storage

4. **Get Firebase Configuration**
   - Go to Project Settings (gear icon)
   - Scroll down to "Your apps"
   - Click "Add app" and select Web (</>) 
   - Register your app with a nickname
   - Copy the configuration object

5. **Set Environment Variables**
   - Copy `.env.example` to `.env.local`
   - Fill in your Firebase configuration values:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

## Deploy Security Rules

1. **Initialize Firebase in your project**
   ```bash
   firebase login
   firebase init
   ```
   - Select "Firestore" and "Storage"
   - Choose your existing project
   - Accept default file names for rules

2. **Deploy Firestore Rules**
   ```bash
   firebase deploy --only firestore:rules
   ```

3. **Deploy Storage Rules**
   ```bash
   firebase deploy --only storage
   ```

## Seed Initial Data

1. **Create sample templates** (optional)
   - Run the seed script to populate templates collection
   - This can be done through an API route or directly in Firebase Console

## Security Rules Explanation

### Firestore Rules
- **Cards**: Only paid cards can be read; new cards can be created as unpaid; payment status can be updated from false to true
- **Templates**: Read-only access for all users
- **Other collections**: Access denied

### Storage Rules
- **Card photos**: Can be uploaded during card creation; can only be read if the card is paid
- **Template assets**: Read-only access
- **Other files**: Access denied

## Testing the Setup

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Check browser console for any Firebase connection errors

3. Test creating a card (should work even without payment)

4. Test accessing a card (should only work for paid cards)

## Troubleshooting

- **Connection errors**: Check your environment variables
- **Permission denied**: Verify your security rules are deployed
- **Storage upload fails**: Check file size and type restrictions
- **CORS errors**: Ensure your domain is authorized in Firebase Console