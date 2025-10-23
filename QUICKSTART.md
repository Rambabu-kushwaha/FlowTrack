# FlowTrack - Quick Start Guide

Welcome to FlowTrack! This guide will get you up and running in 10 minutes.

## 🚀 Quick Start (Local Development)

### Step 1: Download the Kaggle Dataset

1. Go to: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection
2. Download the CSV file
3. Place it in: `FlowTrack/ml/data/raw/`

### Step 2: Train ML Models

```powershell
# Navigate to ML directory
cd ml

# Install dependencies
pip install -r requirements.txt

# Train models (takes 5-10 minutes)
python scripts/train_models.py

# Models will be saved in ml/models/saved/
```

### Step 3: Setup Backend

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate it
.\venv\Scripts\Activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
copy .env.example .env

# Edit .env file with your settings
# At minimum, change SECRET_KEY to a random string

# Start backend server
uvicorn app.main:app --reload
```

✅ Backend running at http://localhost:8000
📚 API docs at http://localhost:8000/docs

### Step 4: Setup Frontend

Open a **NEW** terminal:

```powershell
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Start development server
npm run dev
```

✅ Frontend running at http://localhost:5173

### Step 5: Test the Application

1. **Open browser**: http://localhost:5173

2. **Register a new account**:
   - Click "Register here"
   - Fill in details
   - Choose role: "Admin" (to access all features)
   - Click "Create Account"

3. **Login**:
   - Use your email and password
   - Login successful!

4. **Upload sample data**:
   - Click "Upload Data" in sidebar
   - Enter System ID: `METER-001`
   - Upload a CSV file (use the Kaggle dataset)
   - Click "Upload & Continue"

5. **Run analysis**:
   - Select your upload
   - Choose model type: "Ensemble"
   - Click "Run Analysis"
   - Wait for processing (~30 seconds to few minutes)

6. **View results**:
   - Click "Analysis" in sidebar
   - Click "View Details" on completed analysis
   - See anomaly detection results!

7. **Generate report**:
   - Click "Reports" in sidebar
   - Select your analysis
   - Choose report type (PDF recommended)
   - Click "Generate Report"
   - Download your report!

8. **Admin features** (if you chose admin role):
   - Click "Admin Search"
   - Enter System ID: `METER-001`
   - View all historical data

## 📊 Understanding the Results

### Anomaly Types:
- **Spike**: Sudden increase in consumption
- **Drop**: Sudden decrease in consumption  
- **Theft**: Potential electricity theft indicator
- **Unusual**: Other irregular patterns

### Severity Levels:
- **Critical**: Score ≥ 0.8 (immediate attention needed)
- **High**: Score ≥ 0.6 (investigate soon)
- **Medium**: Score ≥ 0.4 (monitor)
- **Low**: Score < 0.4 (minor irregularity)

## 🎨 Features Overview

### For All Users:
- ✅ Secure login with optional MFA
- ✅ Upload CSV energy data
- ✅ Run ML-powered anomaly detection
- ✅ Interactive dashboards and visualizations
- ✅ Generate PDF/CSV/JSON reports
- ✅ View analysis history
- ✅ Account settings

### Admin-Only Features:
- ✅ Search by System ID across all users
- ✅ View system-wide statistics
- ✅ Access all uploads and analyses
- ✅ User management

## 🧠 ML Models

FlowTrack uses a hybrid approach:

1. **Isolation Forest**: Detects outliers based on consumption patterns
2. **LSTM Autoencoder**: Identifies temporal anomalies using deep learning
3. **Ensemble**: Combines both models (default, recommended)

You can adjust the weights in the Analysis page!

## 🐛 Troubleshooting

### Backend Issues

**"Module not found" error**:
```powershell
# Make sure you're in the virtual environment
.\venv\Scripts\Activate
pip install -r requirements.txt
```

**"Models not found" error**:
```powershell
# Train the models first
cd ml
python scripts/train_models.py
```

**Database errors**:
```powershell
# Delete the database file and restart
del flowtrack.db
uvicorn app.main:app --reload
```

### Frontend Issues

**"Cannot connect to backend"**:
- Check backend is running on port 8000
- Check `.env` has `VITE_API_URL=http://localhost:8000`

**"Module not found"**:
```powershell
# Reinstall dependencies
rm -r node_modules
npm install
```

**Build errors**:
```powershell
# Clear cache and rebuild
npm run build
```

## 📝 Sample CSV Format

Your CSV should have:
- **Date/Time column**: timestamps of readings
- **Consumption column**: energy usage values (kWh)
- **Optional**: Additional features like voltage, current, etc.

Example:
```csv
timestamp,consumption,voltage,current
2024-01-01 00:00:00,45.2,230,12.5
2024-01-01 01:00:00,38.7,229,11.8
2024-01-01 02:00:00,32.1,231,10.2
```

## 🌐 Next Steps

1. **Try different model types**: See which performs best for your data
2. **Adjust ensemble weights**: Fine-tune detection sensitivity
3. **Set up MFA**: Enable two-factor authentication in Settings
4. **Deploy to production**: Follow `DEPLOYMENT.md` guide
5. **Add more data**: Upload multiple System IDs to test admin search

## 💡 Tips

- **Larger datasets** = better model accuracy
- **Regular uploads** = better trend detection
- **Ensemble mode** = most accurate (combines both models)
- **PDF reports** = best for presentations
- **CSV exports** = best for further analysis
- **JSON format** = best for integration with other systems

## 📚 Learn More

- **Full Documentation**: See `README.md`
- **Deployment Guide**: See `DEPLOYMENT.md`
- **API Documentation**: http://localhost:8000/docs
- **Dataset Source**: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection

## 🎓 For Your Final Year Project

### What to Include in Your Report:

1. **Introduction**: Problem statement (electricity theft detection)
2. **Literature Review**: ML techniques for anomaly detection
3. **System Architecture**: FastAPI + React + ML pipeline
4. **ML Models**: 
   - Isolation Forest algorithm
   - LSTM autoencoder architecture
   - Ensemble approach
5. **Implementation**: Tech stack, features, code structure
6. **Results**: 
   - Model accuracy metrics
   - Screenshots of dashboards
   - Sample reports
   - Performance analysis
7. **Deployment**: Cloud hosting strategy
8. **Conclusion**: Achievements and future work

### Demo Tips:

1. Have sample data ready to upload
2. Show the entire workflow: Upload → Analyze → Report
3. Highlight the interactive visualizations
4. Demonstrate admin search functionality
5. Show PDF report generation
6. Explain the ML models and ensemble approach

## ❓ Need Help?

- Check the logs in terminal for error messages
- Verify all environment variables are set
- Ensure ML models are trained
- Check the API documentation at /docs

---

**Congratulations! You now have a fully functional anomaly detection system! 🎉**

Happy detecting! ⚡
