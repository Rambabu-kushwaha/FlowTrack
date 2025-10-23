# 🌐 Firebase Setup Guide

FlowTrack uses Firebase for authentication (optional but recommended for production).

## Quick Start (Skip for Local Testing)

For local development, you can skip Firebase setup initially. The backend will work with basic JWT authentication.

## Firebase Setup (Production)

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Enter project name: "FlowTrack" (or your choice)
4. Disable Google Analytics (optional)
5. Click "Create project"

### Step 2: Enable Authentication

1. In Firebase Console, go to **Build** → **Authentication**
2. Click "Get started"
3. Enable **Email/Password** provider
4. Click "Save"

### Step 3: Get Frontend Configuration

1. Click the **gear icon** → **Project settings**
2. Scroll down to "Your apps"
3. Click the **Web icon** (`</>`)
4. Register app name: "FlowTrack Web"
5. Copy the configuration:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "flowtrack-xxx.firebaseapp.com",
  projectId: "flowtrack-xxx",
  storageBucket: "flowtrack-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

6. Add to `frontend/.env`:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=flowtrack-xxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=flowtrack-xxx
VITE_FIREBASE_STORAGE_BUCKET=flowtrack-xxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### Step 4: Get Backend Service Account

1. In Firebase Console, go to **Project settings**
2. Click **Service accounts** tab
3. Click **Generate new private key**
4. Download the JSON file
5. Save as `backend/firebase-credentials.json`

⚠️ **IMPORTANT**: Add to `.gitignore`:
```
backend/firebase-credentials.json
```

6. Update `backend/.env`:
```env
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json
```

### Step 5: Enable MFA (Optional)

For two-factor authentication:

1. In Firebase Console → Authentication
2. Click **Sign-in method** tab
3. Scroll to **Multi-factor authentication**
4. Click **Enable**
5. Select **SMS** or **TOTP** (we use TOTP)

## Alternative: Skip Firebase (Local Only)

If you don't want to use Firebase for local testing:

1. **Frontend**: Login will use basic email/password (no MFA)
2. **Backend**: JWT authentication will work without Firebase
3. **MFA**: Will use PyOTP for OTP generation (works offline)

Simply don't set the Firebase environment variables, and the app will work with basic auth.

## Using Firebase in Production

### Benefits:
- ✅ Email verification
- ✅ Password reset emails
- ✅ OAuth providers (Google, GitHub, etc.)
- ✅ Phone authentication
- ✅ User management dashboard
- ✅ Free tier: 50K MAU

### Migration to Firebase Auth:

To fully integrate Firebase on frontend:

1. Install Firebase SDK:
```bash
cd frontend
npm install firebase
```

2. Create `frontend/src/services/firebase.js`:
```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
```

3. Update `AuthContext.jsx` to use Firebase methods
4. Backend validates Firebase tokens

## Troubleshooting

### Error: "Firebase not configured"
- Check `.env` files have all required variables
- Verify Firebase project is created
- Ensure credentials file exists

### Error: "Invalid credentials"
- Check Firebase credentials JSON is valid
- Verify service account has proper permissions
- Ensure API keys match between frontend and Firebase

### MFA not working
- Enable MFA in Firebase Console
- Check PyOTP is installed: `pip install pyotp`
- Verify secret is generated and stored

## Security Best Practices

1. **Never commit** Firebase credentials to Git
2. **Use environment variables** for all sensitive data
3. **Enable Firebase App Check** in production
4. **Set up Firebase Security Rules**
5. **Rotate service account keys** periodically
6. **Use separate projects** for dev/staging/prod

## Free Tier Limits

Firebase Authentication Free Tier:
- ✅ Unlimited authentication
- ✅ 50,000 MAU (Monthly Active Users)
- ✅ Phone auth: 10K verifications/month
- ✅ Email verification: Unlimited
- ✅ Multi-factor auth: Included

## Support

For Firebase-specific issues:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Console](https://console.firebase.google.com)
- [Stack Overflow - Firebase](https://stackoverflow.com/questions/tagged/firebase)

For FlowTrack integration:
- Check `backend/app/core/security.py` for auth implementation
- Check `frontend/src/context/AuthContext.jsx` for frontend auth
