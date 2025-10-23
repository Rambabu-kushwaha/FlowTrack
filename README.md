# FlowTrack - Smart Grid Anomaly Detection System

> Production-ready anomaly detection for electricity theft using Machine Learning

## 🎯 Overview

FlowTrack is a comprehensive web application that detects anomalies in smart grid energy data using hybrid ML techniques (Isolation Forest + LSTM). Built for electric utility companies to identify theft, unusual consumption patterns, and data irregularities.

## ✨ Features

- 🔐 **Secure Authentication**: Email/password login with MFA (OTP) via Firebase
- 🤖 **Hybrid ML Detection**: Isolation Forest + LSTM ensemble for accurate anomaly detection
- 📊 **Real-time Dashboards**: Interactive visualizations with Plotly/Recharts
- 📈 **Historical Analysis**: Search and view past analyses by System ID
- 📑 **Export Reports**: CSV, JSON, and PDF export capabilities
- 👥 **Role-based Access**: Admin and Analyst user roles
- ☁️ **Cloud Storage**: Persistent data and model storage

## 🛠️ Tech Stack

### Frontend
- React 18 with Vite
- TailwindCSS for styling
- Recharts & Plotly for visualizations
- Firebase Authentication
- Axios for API calls

### Backend
- FastAPI (Python 3.10+)
- SQLAlchemy ORM
- PostgreSQL / SQLite
- Scikit-learn & TensorFlow/Keras
- Pydantic for validation

### Deployment
- Frontend: Vercel
- Backend: Render / Railway
- Models: Hugging Face Hub / GitHub

## 📦 Project Structure

```
FlowTrack/
├── frontend/               # React application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   └── App.jsx        # Main app component
│   ├── public/
│   └── package.json
│
├── backend/               # FastAPI application
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Configuration
│   │   ├── models/       # Database models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic
│   │   └── main.py       # FastAPI app
│   ├── requirements.txt
│   └── Dockerfile
│
├── ml/                    # Machine Learning pipeline
│   ├── notebooks/        # Jupyter notebooks
│   ├── scripts/          # Training scripts
│   ├── models/           # Saved models
│   └── data/             # Datasets
│
└── docs/                 # Documentation
```

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL (optional, SQLite works too)
- Firebase account (free tier)

### Installation

1. **Clone and setup**
   ```bash
   cd FlowTrack
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate  # Windows
   pip install -r requirements.txt
   ```

3. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Firebase credentials
   ```

4. **Train ML Models** (or download pre-trained)
   ```bash
   cd ml/scripts
   python train_models.py
   ```

5. **Run Backend**
   ```bash
   cd backend
   uvicorn app.main:app --reload
   ```

6. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

7. **Access Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

## 📊 Dataset

Uses the [Electricity Theft Detection](https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection) dataset from Kaggle.

Download and place in `ml/data/raw/` before training.

## 🔑 Environment Variables

### Backend (.env)
```env
DATABASE_URL=sqlite:///./flowtrack.db
SECRET_KEY=your-secret-key
FIREBASE_CREDENTIALS=path/to/firebase-credentials.json
MODEL_PATH=../ml/models/saved
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
```

## 📖 API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🚢 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel --prod
```

### Backend (Render/Railway)
- Push to GitHub
- Connect repository to Render/Railway
- Set environment variables
- Deploy

## 👥 User Roles

- **Admin**: Full access, can search all system IDs, view all reports
- **Analyst**: Can upload data, run analyses, view own reports

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

This is a Final Year Project. Contributions welcome after project submission.

## 📧 Contact

For questions or issues, please open a GitHub issue.

---

Built with ❤️ for Smart Grid Analytics
