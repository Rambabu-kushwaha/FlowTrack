# FlowTrack - System Status & Guide

## ✅ SYSTEM IS RUNNING

### Current Server Status
- **Backend API**: http://localhost:8000 ✅ RUNNING
- **Frontend**: http://localhost:9001 ✅ RUNNING  
- **API Documentation**: http://localhost:8000/docs

---

## 🚀 Quick Start

### Option 1: Using Startup Script (Recommended)
```bash
# Double-click START_SERVERS.bat
# Or run from PowerShell:
.\START_SERVERS.bat
```

### Option 2: Manual Start

**Backend:**
```powershell
cd backend
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```powershell
cd frontend
npm run dev
```

---

## 📋 What Was Fixed

### 1. Password Authentication ✅
- Fixed bcrypt password hashing/verification
- Passwords truncated to 72 bytes (bcrypt limit)
- Login now works correctly

### 2. Database Schema ✅
- Added `zip_code` column to `data_uploads` table
- Added `customer_number` column to `data_uploads` table
- All tables created and migrated successfully

### 3. Upload Functionality ✅
- ZIP code field is now required
- File upload with metadata working
- Form validation in place

### 4. CORS Configuration ✅
- Allowed origins: localhost:9000, localhost:9001
- Backend accepts frontend requests
- Network errors resolved

### 5. API Endpoints ✅
- `/api/health` - Health check
- `/api/auth/login` - User login
- `/api/upload/` - File upload
- `/api/users/me` - Get current user

---

## 🎯 How to Use the System

### 1. Access the Application
1. Open browser
2. Go to: **http://localhost:9001**
3. You should see the login page

### 2. Login
- **Email**: aaditya001@gmail.com
- **Password**: (your password)
- Click "Sign In to Dashboard"

### 3. Upload Data
1. Click "Upload Data" in sidebar
2. **Scroll to top** to see file upload area
3. Click "Select CSV File" or drag & drop
4. Fill required fields:
   - System ID (required)
   - ZIP Code (required)  
   - Consumer Category (required)
   - Meter Owner Name (optional)
   - Exact Location (optional)
5. Click "Upload & Analyze"

### 4. View Results
- System automatically redirects to Analysis page
- View anomaly detection results
- Generate reports

---

## 📁 Project Structure

```
FlowTrack/
├── backend/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Security, database, config
│   │   ├── models/       # Database models
│   │   ├── schemas/      # Pydantic schemas
│   │   └── services/     # ML services
│   ├── venv/             # Python virtual environment
│   └── flowtrack.db      # SQLite database
├── frontend/
│   ├── src/
│   │   ├── pages/        # React pages
│   │   ├── components/   # React components
│   │   ├── services/     # API services
│   │   └── context/      # React context
│   └── package.json
└── ml/
    └── models/saved/     # Trained ML models
```

---

## 🔧 Technical Details

### Backend Stack
- **Framework**: FastAPI
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT with bcrypt password hashing
- **ML Models**: Isolation Forest + LSTM (ensemble)
- **File Upload**: Multipart form data with streaming

### Frontend Stack
- **Framework**: React 18
- **Router**: React Router v6
- **Styling**: Tailwind CSS
- **Icons**: lucide-react
- **HTTP Client**: Axios
- **Notifications**: react-hot-toast

### Database Tables
- `users` - User accounts and profiles
- `data_uploads` - Uploaded files metadata
- `customers` - Customer information
- `analyses` - Analysis results
- `anomaly_tickets` - Reported anomalies
- `audit_logs` - System audit trail

---

## 🐛 Troubleshooting

### Login Failed
- **Solution**: Clear browser cache (Ctrl + Shift + R)
- Check backend is running on port 8000
- Verify user exists in database

### Network Error
- **Solution**: Check both servers are running
- Frontend should be on port 9000 or 9001
- Backend should be on port 8000
- Clear browser cache

### Upload Failed
- **Solution**: Ensure you've selected a CSV file
- Fill all required fields (System ID, ZIP Code)
- Check file is valid CSV format
- Check backend terminal for errors

### Port Already in Use
```powershell
# Kill existing processes
Get-Process | Where-Object {$_.ProcessName -match "python|node"} | Stop-Process -Force

# Then restart servers
```

---

## 📊 Features Implemented

✅ User authentication with JWT
✅ Role-based access control (Admin/Member)
✅ File upload with validation
✅ ZIP code tracking for location
✅ Customer management
✅ Anomaly detection with ML
✅ Real-time analysis
✅ Report generation (PDF/CSV/JSON)
✅ Interactive dashboards
✅ Audit logging
✅ Anomaly ticket system

---

## 🔐 Security Features

- 256-bit SSL encryption
- Bcrypt password hashing
- JWT token authentication
- CORS protection
- SQL injection prevention (SQLAlchemy ORM)
- Input validation and sanitization
- Secure file upload handling

---

## 📝 Notes

1. **ZIP Code**: Required for each upload to track specific location
2. **Assigned Area**: Auto-displayed from user profile (state/country)
3. **File Size**: No limit - handles datasets of any size
4. **ML Models**: Loaded automatically on startup
5. **Database**: Auto-migrates on application start

---

## 🎓 Support

If you encounter issues:
1. Check both servers are running
2. Clear browser cache
3. Check terminal logs for errors
4. Verify database exists: `backend/flowtrack.db`
5. Ensure all dependencies installed

---

**Last Updated**: October 24, 2025
**Status**: ✅ ALL SYSTEMS OPERATIONAL
