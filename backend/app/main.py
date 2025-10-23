"""
FlowTrack Backend - FastAPI Application
Anomaly Detection in Smart Grid Energy Data
"""

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
from pathlib import Path

from app.core.config import settings
from app.core.database import engine, Base
from app.api import auth, upload, analysis, reports, admin, users, tickets, analytics, members

# Create necessary directories
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.REPORTS_DIR, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    print("🚀 Starting FlowTrack Backend...")
    
    # Create database tables
    Base.metadata.create_all(bind=engine)
    print("✅ Database initialized")
    
    # Load ML models
    from app.services.ml_service import MLService
    ml_service = MLService()
    await ml_service.load_models()
    print("✅ ML models loaded")
    
    yield
    
    # Shutdown
    print("👋 Shutting down FlowTrack Backend...")


# Initialize FastAPI app with unlimited request body size
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="Smart Grid Anomaly Detection System with ML - Supports unlimited dataset sizes",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Remove default request body size limit
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

class UnlimitedSizeMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Allow unlimited request body size
        request._body = await request.body()
        response = await call_next(request)
        return response

# Note: FastAPI/Starlette doesn't have a hard limit by default for streaming uploads
# The chunked upload implementation in upload.py handles large files efficiently

# Mount static files for reports
if os.path.exists(settings.REPORTS_DIR):
    app.mount("/reports", StaticFiles(directory=settings.REPORTS_DIR), name="reports")

# Mount static files for uploaded documents
uploads_docs_dir = os.path.join(settings.UPLOAD_DIR, "documents")
if os.path.exists(uploads_docs_dir):
    app.mount("/uploads/documents", StaticFiles(directory=uploads_docs_dir), name="documents")

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(upload.router, prefix="/api/upload", tags=["Data Upload"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["Analysis"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(members.router, prefix="/api", tags=["Members"])
app.include_router(tickets.router, prefix="/api", tags=["Tickets"])
app.include_router(analytics.router, prefix="/api/admin", tags=["Analytics"])


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to FlowTrack API",
        "version": settings.VERSION,
        "docs": "/docs",
        "status": "operational"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.VERSION
    }


@app.get("/api/health")
async def api_health_check():
    """API Health check endpoint"""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.VERSION
    }


@app.get("/api/info")
async def api_info():
    """API information"""
    return {
        "name": settings.APP_NAME,
        "version": settings.VERSION,
        "description": "Anomaly Detection in Smart Grid Energy Data",
        "ml_models": {
            "isolation_forest": "Loaded",
            "lstm": "Loaded",
            "ensemble": "Active"
        },
        "features": [
            "Secure Authentication with MFA",
            "Real-time Anomaly Detection",
            "Historical Data Search",
            "Interactive Dashboards",
            "PDF/CSV/JSON Export",
            "Role-based Access Control"
        ]
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
