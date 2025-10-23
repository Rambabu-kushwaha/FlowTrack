# FlowTrack Testing Plan

## ✅ Current Status

**System Requirements:**
- ✅ Python 3.11.4 installed
- ✅ Node.js 22.14.0 installed
- ✅ Sample dataset created (38 records with normal + anomalies)

## 🚀 Testing Steps (Run in Order)

### Step 1: Install Backend Dependencies

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate

# Install dependencies
pip install -r requirements.txt

# Go back to root
cd ..
```

### Step 2: Train ML Models

```powershell
# Navigate to ML folder
cd ml

# Install ML dependencies
pip install -r requirements.txt

# Train models (uses sample_data.csv)
python scripts/train_models.py

# Verify models were created
dir models\saved\
# Should see: isolation_forest.joblib, lstm_model.h5, scaler.joblib

# Go back to root
cd ..
```

### Step 3: Configure Backend Environment

```powershell
# Copy environment template
cd backend
copy .env.example .env

# Edit .env file and set:
# SECRET_KEY=your-super-secret-key-change-this-in-production-min-32-chars
# DATABASE_URL=sqlite:///./flowtrack.db

cd ..
```

### Step 4: Start Backend Server

```powershell
# In backend folder
cd backend
.\venv\Scripts\Activate
uvicorn app.main:app --reload

# Should see:
# INFO:     Uvicorn running on http://127.0.0.1:8000
# INFO:     Application startup complete.
```

**Keep this terminal open!** Backend is now running.

### Step 5: Install Frontend Dependencies (New Terminal)

Open a **NEW PowerShell terminal** and run:

```powershell
cd c:\Users\ramba\Desktop\FlowTrack\frontend

# Install dependencies
npm install

# This will take a few minutes
```

### Step 6: Configure Frontend Environment

```powershell
# Still in frontend folder
copy .env.example .env

# Edit .env if needed (default should work for local testing)
# VITE_API_URL=http://localhost:8000
```

### Step 7: Start Frontend Server

```powershell
# Still in frontend folder
npm run dev

# Should see:
# VITE v5.x.x ready in XXX ms
# ➜  Local:   http://localhost:5173/
```

### Step 8: Test the Application

1. **Open Browser:** http://localhost:5173

2. **Register New User:**
   - Click "Sign Up"
   - Name: Test Admin
   - Email: admin@test.com
   - Password: Test123!
   - Role: Admin
   - Click "Sign Up"

3. **Login:**
   - Email: admin@test.com
   - Password: Test123!
   - Click "Sign In"

4. **Upload Sample Data:**
   - Click "Upload Data" in sidebar
   - Click "Choose File" or drag-and-drop
   - Select: `FlowTrack\ml\data\raw\sample_data.csv`
   - System ID: TEST-SYSTEM-001
   - Meter Number: MTR-TEST-001
   - Location: Test Building, Test Street
   - Click "Upload"

5. **Run Analysis:**
   - Click "Run Analysis" in sidebar
   - Select your uploaded file
   - Choose "Ensemble (IF + LSTM)"
   - Keep default weights (0.5 each)
   - Click "Run Analysis"
   - Wait 10-20 seconds

6. **View Results:**
   - Click "View Details" on completed analysis
   - Should see:
     - Summary statistics
     - Anomaly breakdown chart
     - Scatter plot of anomaly scores
     - Table of detected anomalies

7. **Generate Report:**
   - Click "Reports" in sidebar
   - Select your analysis
   - Choose format (PDF/CSV/JSON)
   - Click "Generate Report"
   - Click "Download"

8. **Test Admin Search:**
   - Click "Admin Search" in sidebar
   - Enter System ID: TEST-SYSTEM-001
   - Click "Search"
   - Should see your upload and analysis

9. **Update Settings:**
   - Click "Settings" in sidebar
   - Update your name
   - Click "Save Changes"

## 🎯 Expected Results

### Sample Data Breakdown:
- **Total Records:** 38
- **Normal Consumers:** 15 (FLAG=0, consistent consumption)
- **Theft Cases:** 10 (FLAG=1, sudden drops in consumption)
- **Anomalies:** 13 (spikes and drops)

### ML Model Expectations:
- **Isolation Forest:** Should detect ~15-20 anomalies
- **LSTM:** Should detect consumption pattern changes
- **Ensemble:** Should identify 20-25 total anomalies with varying severity

### Analysis Results Should Show:
- ✅ Total records analyzed
- ✅ Anomalies detected (15-25)
- ✅ Normal records
- ✅ Anomaly rate (40-65%)
- ✅ Charts with data points
- ✅ Table with anomaly details

## 🐛 Troubleshooting

### Backend won't start:
```powershell
# Check if virtual environment is activated
# Prompt should show: (venv)

# If not activated:
cd backend
.\venv\Scripts\Activate

# Try starting again
uvicorn app.main:app --reload
```

### Frontend won't start:
```powershell
# Delete node_modules and reinstall
cd frontend
Remove-Item -Recurse -Force node_modules
npm install
npm run dev
```

### Models won't train:
```powershell
# Check if sample data exists
dir ml\data\raw\sample_data.csv

# If missing, the file was not created
# Check if dependencies are installed
cd ml
pip install -r requirements.txt
```

### Analysis fails:
- Check backend logs for errors
- Verify models exist in `ml/models/saved/`
- Check CSV file format (must have required columns)
- Try with smaller file first

### Can't login:
- Check backend is running (http://localhost:8000/docs)
- Check browser console for errors (F12)
- Try registering a new user
- Check database file exists: `backend/flowtrack.db`

## ✅ Success Criteria

You'll know everything works when:

1. ✅ Backend starts without errors
2. ✅ Frontend loads at http://localhost:5173
3. ✅ Can register and login
4. ✅ Can upload CSV file
5. ✅ Analysis completes successfully
6. ✅ Charts render with data
7. ✅ Can generate and download reports
8. ✅ Admin search returns results
9. ✅ No errors in browser console
10. ✅ No errors in backend terminal

## 🎊 Next Steps After Testing

Once everything works with sample data:

1. **Download Real Kaggle Dataset:**
   - https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection
   - Place in `ml/data/raw/`

2. **Retrain Models:**
   ```powershell
   cd ml
   python scripts/train_models.py
   ```

3. **Test with Real Data:**
   - Upload Kaggle CSV
   - Run analysis
   - Compare results with published benchmarks

4. **Deploy to Production:**
   - Follow DEPLOYMENT.md
   - Deploy backend to Render/Railway
   - Deploy frontend to Vercel

## 📞 Need Help?

If you encounter any issues:
1. Check the error message carefully
2. Review the specific guide (QUICKSTART.md, DEPLOYMENT.md)
3. Verify all prerequisites are met
4. Check that all services are running
5. Try restarting services

---

**Ready to test? Start with Step 1! 🚀**
