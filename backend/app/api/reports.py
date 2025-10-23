"""
Reports API Endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from datetime import datetime
import os
import json
from typing import List
import pandas as pd

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User, Analysis, Report
from app.schemas.schemas import ReportCreate, ReportResponse
from app.services.report_service import generate_pdf_report, generate_csv_report, generate_json_report

router = APIRouter()


@router.post("/", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
async def create_report(
    report_data: ReportCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate a report from analysis"""
    
    # Get analysis
    analysis = db.query(Analysis).filter(Analysis.id == report_data.analysis_id).first()
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found"
        )
    
    # Check ownership
    if analysis.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this analysis"
        )
    
    if analysis.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Analysis not completed yet"
        )
    
    # Create reports directory
    os.makedirs(settings.REPORTS_DIR, exist_ok=True)
    
    # Generate report based on type
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"report_{analysis.id}_{timestamp}.{report_data.report_type}"
    filepath = os.path.join(settings.REPORTS_DIR, filename)
    
    summary = None
    
    try:
        if report_data.report_type == "pdf":
            summary = generate_pdf_report(analysis, filepath, db)
        elif report_data.report_type == "csv":
            summary = generate_csv_report(analysis, filepath)
        elif report_data.report_type == "json":
            summary = generate_json_report(analysis, filepath, db)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid report type"
            )
        
        # Get file size
        file_size = os.path.getsize(filepath)
        
        # Create report record
        report = Report(
            analysis_id=analysis.id,
            report_type=report_data.report_type,
            filename=filename,
            filepath=filepath,
            file_size=file_size,
            summary=summary
        )
        
        db.add(report)
        db.commit()
        db.refresh(report)
        
        return report
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating report: {str(e)}"
        )


@router.get("/analysis/{analysis_id}", response_model=List[ReportResponse])
async def get_analysis_reports(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all reports for an analysis"""
    
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found"
        )
    
    # Check ownership
    if analysis.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    reports = db.query(Report).filter(Report.analysis_id == analysis_id).all()
    return reports


@router.get("/download/{report_id}")
async def download_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Download a report file"""
    
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Check ownership through analysis
    analysis = db.query(Analysis).filter(Analysis.id == report.analysis_id).first()
    if analysis.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    if not os.path.exists(report.filepath):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report file not found"
        )
    
    return FileResponse(
        path=report.filepath,
        filename=report.filename,
        media_type="application/octet-stream"
    )


@router.delete("/{report_id}")
async def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a report"""
    
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Check ownership
    analysis = db.query(Analysis).filter(Analysis.id == report.analysis_id).first()
    if analysis.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    # Delete file
    if os.path.exists(report.filepath):
        os.remove(report.filepath)
    
    db.delete(report)
    db.commit()
    
    return {"message": "Report deleted successfully"}
