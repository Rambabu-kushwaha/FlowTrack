"""
Data Upload API Endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime
import pandas as pd
import os
from pathlib import Path

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User, DataUpload, AuditLog
from app.schemas.schemas import DataUploadResponse

router = APIRouter()


@router.post("/", response_model=DataUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_data(
    file: UploadFile = File(...),
    system_id: str = Form(...),
    category: str = Form("household"),
    meter_name: str = Form(None),
    meter_address: str = Form(None),
    zip_code: str = Form(None),
    customer_number: str = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Upload energy consumption CSV data"""
    
    # Validate file extension
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV files are allowed"
        )
    
    # Create user-specific upload directory
    user_upload_dir = Path(settings.UPLOAD_DIR) / str(current_user.id)
    user_upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Save file using streaming for large files (no size limit)
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    safe_filename = f"{system_id}_{timestamp}_{file.filename}"
    filepath = user_upload_dir / safe_filename
    
    # Stream large files in chunks to handle any size
    file_size = 0
    try:
        with open(filepath, "wb") as f:
            # Reset file pointer to beginning
            await file.seek(0)
            while chunk := await file.read(settings.CHUNK_SIZE):
                f.write(chunk)
                file_size += len(chunk)
    except Exception as e:
        # Clean up partial file if upload fails
        if filepath.exists():
            os.remove(filepath)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"File upload failed: {str(e)}"
        )
    
    # Parse CSV to get statistics
    try:
        df = pd.read_csv(filepath)
        total_records = len(df)
        
        # Try to extract date range
        date_range_start = None
        date_range_end = None
        
        # Look for date/timestamp columns
        date_columns = [col for col in df.columns if 'date' in col.lower() or 'time' in col.lower()]
        if date_columns:
            date_col = date_columns[0]
            df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
            date_range_start = df[date_col].min()
            date_range_end = df[date_col].max()
        
    except Exception as e:
        # Delete file if parsing fails
        os.remove(filepath)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid CSV file: {str(e)}"
        )
    
    # Create database record
    upload = DataUpload(
        user_id=current_user.id,
        customer_number=customer_number,
        system_id=system_id,
        category=category,
        meter_name=meter_name,
        meter_address=meter_address,
        zip_code=zip_code,
        filename=safe_filename,
        filepath=str(filepath),
        file_size=file_size,
        total_records=total_records,
        date_range_start=date_range_start,
        date_range_end=date_range_end,
        status="uploaded"
    )
    
    db.add(upload)
    db.commit()
    db.refresh(upload)
    
    # Log action
    log = AuditLog(
        user_id=current_user.id,
        action="upload",
        resource_type="data_upload",
        resource_id=upload.id,
        details={"system_id": system_id, "filename": file.filename}
    )
    db.add(log)
    db.commit()
    
    return upload


@router.get("/my-uploads", response_model=list[DataUploadResponse])
async def get_my_uploads(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 50
):
    """Get current user's uploads"""
    uploads = db.query(DataUpload).filter(
        DataUpload.user_id == current_user.id
    ).order_by(DataUpload.uploaded_at.desc()).offset(skip).limit(limit).all()
    
    return uploads


@router.get("/{upload_id}", response_model=DataUploadResponse)
async def get_upload(
    upload_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific upload details"""
    upload = db.query(DataUpload).filter(DataUpload.id == upload_id).first()
    
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Upload not found"
        )
    
    # Check ownership or admin
    if upload.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this upload"
        )
    
    return upload


@router.delete("/{upload_id}")
async def delete_upload(
    upload_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an upload"""
    upload = db.query(DataUpload).filter(DataUpload.id == upload_id).first()
    
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Upload not found"
        )
    
    # Check ownership or admin
    if upload.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this upload"
        )
    
    # Delete file
    if os.path.exists(upload.filepath):
        os.remove(upload.filepath)
    
    # Delete database record (cascades to analyses and reports)
    db.delete(upload)
    db.commit()
    
    return {"message": "Upload deleted successfully"}
