# FlowTrack Project - Installation Checklist

Use this checklist to ensure everything is set up correctly.

## ✅ Pre-Installation

- [ ] Python 3.10+ installed
- [ ] Node.js 18+ installed
- [ ] Git installed (optional, for version control)
- [ ] Code editor (VS Code recommended)

## 📥 Dataset

- [ ] Downloaded Kaggle dataset from: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection
- [ ] Placed CSV file in `ml/data/raw/` directory
- [ ] Verified file is readable (open in Excel/Notepad)

## 🧠 ML Models

- [ ] Installed ML dependencies: `pip install -r ml/requirements.txt`
- [ ] Trained models: `python ml/scripts/train_models.py`
- [ ] Verified files exist in `ml/models/saved/`:
  - [ ] `isolation_forest.joblib`
  - [ ] `lstm_model.h5`
  - [ ] `scaler.joblib`

## 🔧 Backend Setup

- [ ] Created virtual environment: `python -m venv backend/venv`
- [ ] Activated venv: `backend\venv\Scripts\Activate`
- [ ] Installed dependencies: `pip install -r backend/requirements.txt`
- [ ] Copied `.env.example` to `.env`
- [ ] Updated `SECRET_KEY` in `.env` (generate random string)
- [ ] Optionally configured Firebase (see FIREBASE_SETUP.md)
- [ ] Can start backend: `uvicorn app.main:app --reload`
- [ ] Backend accessible at: http://localhost:8000
- [ ] API docs accessible at: http://localhost:8000/docs

## 🎨 Frontend Setup

- [ ] Installed dependencies: `npm install` in `frontend/`
- [ ] Copied `.env.example` to `.env`
- [ ] Updated `VITE_API_URL` if backend is not on localhost:8000
- [ ] Optionally configured Firebase environment variables
- [ ] Can start frontend: `npm run dev`
- [ ] Frontend accessible at: http://localhost:5173

## 🧪 Functionality Testing

### Authentication
- [ ] Can register new user
- [ ] Can login with credentials
- [ ] Can logout
- [ ] Can access protected routes
- [ ] MFA setup works (if Firebase configured)

### Data Upload
- [ ] Can upload CSV file
- [ ] File appears in uploads list
- [ ] System ID is captured correctly
- [ ] File validation works (rejects non-CSV)

### Analysis
- [ ] Can select uploaded file
- [ ] Can choose model type
- [ ] Can run analysis
- [ ] Analysis completes successfully
- [ ] Results appear in analysis history

### Results & Visualization
- [ ] Can view analysis details
- [ ] Charts render correctly
- [ ] Anomaly data displays in table
- [ ] Statistics are accurate

### Reports
- [ ] Can generate PDF report
- [ ] Can generate CSV report
- [ ] Can generate JSON report
- [ ] Can download reports
- [ ] Reports contain correct data

### Admin Features (Admin role only)
- [ ] Can access Admin Search
- [ ] Can search by System ID
- [ ] Results show all matching data
- [ ] Can view cross-user data

### Settings
- [ ] Can update profile name
- [ ] Can update address
- [ ] Can change password

## 🌐 Optional: Firebase Integration

- [ ] Created Firebase project
- [ ] Enabled Email/Password authentication
- [ ] Copied config to frontend `.env`
- [ ] Downloaded service account JSON to backend
- [ ] Updated backend `.env` with Firebase path
- [ ] Email verification works
- [ ] MFA enrollment works
- [ ] OAuth providers configured (optional)

## 🚀 Deployment (Production)

### Backend Deployment
- [ ] Created account on Render/Railway
- [ ] Connected GitHub repository
- [ ] Configured environment variables
- [ ] Set correct build/start commands
- [ ] Deployed successfully
- [ ] API is accessible at production URL
- [ ] API docs accessible: `/docs`

### Frontend Deployment
- [ ] Created account on Vercel
- [ ] Connected GitHub repository
- [ ] Configured environment variables
- [ ] Updated `VITE_API_URL` to production backend
- [ ] Deployed successfully
- [ ] Frontend accessible at production URL
- [ ] Can login and use all features

### Database (Production)
- [ ] Created PostgreSQL database (Supabase/Render)
- [ ] Updated `DATABASE_URL` in backend env
- [ ] Database tables created automatically
- [ ] Data persists correctly

### ML Models (Production)
- [ ] Uploaded models to Hugging Face Hub OR
- [ ] Committed models to GitHub LFS OR
- [ ] Uploaded models to cloud storage
- [ ] Backend can load models successfully

## 📊 Performance & Optimization

- [ ] Backend responds quickly (< 2 seconds)
- [ ] Frontend loads quickly
- [ ] Large files (5-10MB) upload successfully
- [ ] Analysis completes in reasonable time
- [ ] Charts render smoothly
- [ ] No console errors in browser

## 🔒 Security Checklist

- [ ] `.env` files are in `.gitignore`
- [ ] Firebase credentials not committed
- [ ] Strong `SECRET_KEY` set
- [ ] CORS configured correctly
- [ ] API endpoints require authentication
- [ ] Admin routes check user role
- [ ] Passwords are hashed
- [ ] File uploads validated
- [ ] SQL injection prevented (using ORM)

## 📚 Documentation

- [ ] Read README.md
- [ ] Read QUICKSTART.md
- [ ] Read DEPLOYMENT.md
- [ ] Read PROJECT_SUMMARY.md
- [ ] Understand ML model architecture
- [ ] Know how to train new models
- [ ] Know how to add new features

## 🎓 Final Year Project Preparation

- [ ] Can demo full workflow
- [ ] Screenshots of all features
- [ ] Generated sample reports
- [ ] Prepared architecture diagrams
- [ ] Written project report sections
- [ ] Tested with different datasets
- [ ] Prepared presentation slides
- [ ] Can explain ML models used
- [ ] Can explain tech stack choices

## 🐛 Troubleshooting Completed

- [ ] Know how to view backend logs
- [ ] Know how to view browser console
- [ ] Know how to restart services
- [ ] Know how to clear database
- [ ] Know how to retrain models
- [ ] Have backup of working code

## 🎉 Final Verification

Run this comprehensive test:

1. **Register** a new admin user
2. **Login** with the new account
3. **Upload** a CSV file with System ID "TEST-001"
4. **Run analysis** using Ensemble model
5. **View** detailed results with charts
6. **Generate** a PDF report
7. **Download** the report
8. **Search** for "TEST-001" in Admin Search
9. **Update** your profile in Settings
10. **Logout** and login again

If all steps work: ✅ **PROJECT READY!**

---

## 📞 Support

If you encounter issues:

1. Check the specific guide in docs/
2. Review error messages carefully
3. Verify environment variables
4. Check that all services are running
5. Restart services if needed
6. Clear cache and try again

## 🎊 Success!

When all checkboxes are ticked, you have:

✅ A fully functional anomaly detection system  
✅ Production-ready deployment  
✅ Complete documentation  
✅ Final Year Project ready for submission  
✅ Demo-ready application  

**Congratulations! 🎉**
