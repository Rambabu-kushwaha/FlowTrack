# Setup and Deployment Guide

## Prerequisites

- Python 3.10+
- Node.js 18+
- Git

## Local Development Setup

### Backend Setup

1. **Navigate to backend directory**
   ```powershell
   cd backend
   ```

2. **Create virtual environment**
   ```powershell
   python -m venv venv
   ```

3. **Activate virtual environment**
   ```powershell
   .\venv\Scripts\Activate
   ```

4. **Install dependencies**
   ```powershell
   pip install -r requirements.txt
   ```

5. **Create environment file**
   ```powershell
   cp .env.example .env
   ```
   
   Edit `.env` and configure your settings (especially SECRET_KEY and Firebase credentials)

6. **Train ML Models** (First time only)
   ```powershell
   cd ..\ml
   pip install -r requirements.txt
   
   # Download Kaggle dataset and place in ml/data/raw/
   # Then run:
   python scripts\train_models.py
   
   cd ..\backend
   ```

7. **Run backend**
   ```powershell
   uvicorn app.main:app --reload
   ```
   
   Backend will be available at http://localhost:8000
   API docs at http://localhost:8000/docs

### Frontend Setup

1. **Navigate to frontend directory** (new terminal)
   ```powershell
   cd frontend
   ```

2. **Install dependencies**
   ```powershell
   npm install
   ```

3. **Create environment file**
   ```powershell
   cp .env.example .env
   ```
   
   Edit `.env` with your Firebase credentials

4. **Run frontend**
   ```powershell
   npm run dev
   ```
   
   Frontend will be available at http://localhost:5173

## Production Deployment

### Deploy Backend to Render/Railway

1. **Push code to GitHub**
   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy on Render**
   - Go to https://render.com
   - Create New > Web Service
   - Connect your GitHub repository
   - Configure:
     - Build Command: `pip install -r backend/requirements.txt`
     - Start Command: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Add environment variables from `.env`
   - Deploy

3. **Or Deploy on Railway**
   - Go to https://railway.app
   - New Project > Deploy from GitHub
   - Select your repository
   - Configure environment variables
   - Deploy

### Deploy Frontend to Vercel

1. **Navigate to frontend directory**
   ```powershell
   cd frontend
   ```

2. **Build for production**
   ```powershell
   npm run build
   ```

3. **Deploy to Vercel**
   ```powershell
   npm install -g vercel
   vercel
   ```
   
   Or use Vercel's GitHub integration:
   - Go to https://vercel.com
   - Import your GitHub repository
   - Configure:
     - Framework Preset: Vite
     - Root Directory: `frontend`
   - Add environment variables
   - Deploy

### Environment Variables for Production

**Backend (Render/Railway):**
```
DATABASE_URL=your-postgres-url
SECRET_KEY=your-strong-secret-key
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json
MODEL_PATH=../ml/models/saved
ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app
```

**Frontend (Vercel):**
```
VITE_API_URL=https://your-backend.onrender.com
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
```

## Firebase Setup

1. Go to https://console.firebase.google.com
2. Create a new project
3. Enable Authentication > Email/Password
4. Get your config from Project Settings > General
5. Download service account key for backend
6. Update environment variables

## Database Migration (PostgreSQL)

If using PostgreSQL instead of SQLite:

1. **Create PostgreSQL database** (e.g., on Supabase, Render, or Railway)

2. **Update DATABASE_URL** in `.env`:
   ```
   DATABASE_URL=postgresql://user:password@host:5432/dbname
   ```

3. **Tables will auto-create** on first run

## Uploading ML Models

If you trained models locally:

1. **Upload to Hugging Face Hub** (recommended):
   ```powershell
   pip install huggingface_hub
   python
   ```
   ```python
   from huggingface_hub import HfApi
   api = HfApi()
   api.upload_folder(
       folder_path="ml/models/saved",
       repo_id="your-username/flowtrack-models",
       repo_type="model"
   )
   ```

2. **Or commit to GitHub** (if small enough):
   ```powershell
   git lfs install
   git lfs track "*.joblib"
   git lfs track "*.h5"
   git add .gitattributes
   git add ml/models/saved/
   git commit -m "Add trained models"
   git push
   ```

## Troubleshooting

### Backend won't start
- Check all environment variables are set
- Ensure ML model files exist in correct location
- Check Python version (3.10+)

### Frontend can't connect to backend
- Verify VITE_API_URL points to correct backend URL
- Check CORS settings in backend
- Verify backend is running

### ML models not loading
- Check MODEL_PATH in backend .env
- Ensure model files exist and are accessible
- Check file permissions

## Testing

Create a test user and upload sample data to verify:
1. Registration/Login works
2. File upload works
3. Analysis runs successfully
4. Reports generate correctly
5. Admin search functions (for admin users)

## Support

For issues:
1. Check logs in backend console
2. Check browser console for frontend errors
3. Verify all environment variables are correct
4. Ensure database is accessible
