"""
Analysis API Endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
import os

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User, Analysis, DataUpload, AuditLog
from app.schemas.schemas import AnalysisCreate, AnalysisResponse, AnalysisDetailResponse, AnomalyRecord
from app.services.ml_service import ml_service

router = APIRouter()


async def run_analysis_background(
    analysis_id: int,
    upload_filepath: str,
    model_type: str,
    if_weight: float,
    lstm_weight: float
):
    """Background task to run analysis"""
    from app.core.database import SessionLocal
    
    db = SessionLocal()
    try:
        analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
        
        if not analysis:
            return
        
        # Run ML analysis
        results = await ml_service.analyze_data(
            upload_filepath,
            model_type=model_type,
            if_weight=if_weight,
            lstm_weight=lstm_weight
        )
        
        # Save results to CSV
        results_dir = os.path.join("./uploads", str(analysis.user_id), "results")
        os.makedirs(results_dir, exist_ok=True)
        
        results_filename = f"analysis_{analysis_id}_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.csv"
        results_filepath = os.path.join(results_dir, results_filename)
        
        results['data'].to_csv(results_filepath, index=False)
        
        # Get previous analysis for comparison
        prev_analysis = db.query(Analysis).filter(
            Analysis.system_id == analysis.system_id,
            Analysis.id < analysis_id,
            Analysis.status == "completed"
        ).order_by(Analysis.completed_at.desc()).first()
        
        consumption_change_pct = None
        anomaly_change_pct = None
        prev_analysis_id = None
        
        if prev_analysis:
            prev_analysis_id = prev_analysis.id
            # Calculate consumption change
            if prev_analysis.hourly_avg and results.get('hourly_avg'):
                consumption_change_pct = ((results['hourly_avg'] - prev_analysis.hourly_avg) / prev_analysis.hourly_avg) * 100
            # Calculate anomaly detection change
            if prev_analysis.anomalies_detected > 0:
                anomaly_change_pct = ((results['anomalies_detected'] - prev_analysis.anomalies_detected) / prev_analysis.anomalies_detected) * 100
        
        # Update analysis record
        analysis.total_records_analyzed = results['total_records']
        analysis.anomalies_detected = results['anomalies_detected']
        analysis.anomaly_percentage = results['anomaly_percentage']
        analysis.hourly_avg = results.get('hourly_avg')
        analysis.daily_avg = results.get('daily_avg')
        analysis.weekly_avg = results.get('weekly_avg')
        analysis.monthly_avg = results.get('monthly_avg')
        analysis.prev_analysis_id = prev_analysis_id
        analysis.consumption_change_pct = consumption_change_pct
        analysis.anomaly_change_pct = anomaly_change_pct
        analysis.spike_count = results['spike_count']
        analysis.drop_count = results['drop_count']
        analysis.theft_count = results['theft_count']
        analysis.avg_anomaly_score = results['avg_anomaly_score']
        analysis.max_anomaly_score = results['max_anomaly_score']
        analysis.min_anomaly_score = results['min_anomaly_score']
        analysis.results_filepath = results_filepath
        analysis.status = "completed"
        analysis.completed_at = datetime.utcnow()
        
        db.commit()
        
    except Exception as e:
        print(f"Error in analysis: {str(e)}")
        if analysis:
            analysis.status = "failed"
            db.commit()
    finally:
        db.close()


@router.post("/", response_model=AnalysisResponse, status_code=status.HTTP_201_CREATED)
async def create_analysis(
    analysis_data: AnalysisCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create and run a new analysis"""
    
    # Get upload
    upload = db.query(DataUpload).filter(DataUpload.id == analysis_data.upload_id).first()
    
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Upload not found"
        )
    
    # Check ownership
    if upload.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to analyze this upload"
        )
    
    # Create analysis record
    analysis = Analysis(
        user_id=current_user.id,
        upload_id=upload.id,
        system_id=upload.system_id,
        model_type=analysis_data.model_type,
        isolation_forest_weight=analysis_data.isolation_forest_weight,
        lstm_weight=analysis_data.lstm_weight,
        total_records_analyzed=0,
        anomalies_detected=0,
        anomaly_percentage=0.0,
        status="processing"
    )
    
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    
    # Run analysis in background
    background_tasks.add_task(
        run_analysis_background,
        analysis.id,
        upload.filepath,
        analysis_data.model_type,
        analysis_data.isolation_forest_weight,
        analysis_data.lstm_weight
    )
    
    # Log action
    log = AuditLog(
        user_id=current_user.id,
        action="analyze",
        resource_type="analysis",
        resource_id=analysis.id,
        details={"upload_id": upload.id, "system_id": upload.system_id}
    )
    db.add(log)
    db.commit()
    
    return analysis


@router.get("/my-analyses", response_model=List[AnalysisResponse])
async def get_my_analyses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 50
):
    """Get current user's analyses"""
    analyses = db.query(Analysis).filter(
        Analysis.user_id == current_user.id
    ).order_by(Analysis.started_at.desc()).offset(skip).limit(limit).all()
    
    return analyses


@router.get("/{analysis_id}", response_model=AnalysisDetailResponse)
async def get_analysis(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific analysis with details"""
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
            detail="Not authorized to access this analysis"
        )
    
    # Load anomaly details if completed
    anomalies = []
    statistics = {}
    
    if analysis.status == "completed" and analysis.results_filepath:
        try:
            import pandas as pd
            results_df = pd.read_csv(analysis.results_filepath)
            
            # Strategy: Get ALL anomalies + sample of normal data for time series visualization
            # This ensures chart shows the full picture
            
            # Get all anomalies (flagged as is_anomaly=True)
            anomaly_df = results_df[results_df.get('is_anomaly', False) == True]
            print(f"📊 Found {len(anomaly_df)} anomalies in results")
            
            # Get sample of normal data for context (take every Nth row to spread across dataset)
            normal_df = results_df[results_df.get('is_anomaly', False) == False]
            
            # Calculate sampling rate to get ~100-150 normal points
            if len(normal_df) > 150:
                sample_rate = len(normal_df) // 100
                normal_sample = normal_df.iloc[::sample_rate].head(150)
            else:
                normal_sample = normal_df
            
            print(f"📊 Sampled {len(normal_sample)} normal points from {len(normal_df)} total")
            
            # Combine anomalies + normal sample, then sort by index to maintain time order
            time_series_df = pd.concat([anomaly_df, normal_sample]).sort_index()
            
            # Limit total points to 500 for performance (but prioritize anomalies)
            if len(time_series_df) > 500:
                # Keep all anomalies, sample more aggressively from normal data
                time_series_df = pd.concat([
                    anomaly_df,  # All anomalies
                    normal_sample.head(500 - len(anomaly_df))  # Fill remaining with normal
                ]).sort_index()
            
            print(f"📊 Final time series: {len(time_series_df)} points ({len(anomaly_df)} anomalies + {len(time_series_df) - len(anomaly_df)} normal)")
            
            for _, row in time_series_df.iterrows():
                # Determine anomaly type - only set if is_anomaly is True
                anomaly_type = None
                if row.get('is_anomaly', False):
                    anomaly_type = row.get('anomaly_type')
                
                anomalies.append(AnomalyRecord(
                    timestamp=row.get('timestamp', datetime.utcnow()),
                    consumption=float(row['consumption']),
                    anomaly_score=float(row['anomaly_score']),
                    is_anomaly=bool(row.get('is_anomaly', False)),
                    anomaly_type=anomaly_type,
                    severity=row.get('severity') if row.get('is_anomaly', False) else None
                ))
            
            # Calculate additional statistics
            statistics = {
                "total_consumption": float(results_df['consumption'].sum()),
                "avg_consumption": float(results_df['consumption'].mean()),
                "max_consumption": float(results_df['consumption'].max()),
                "min_consumption": float(results_df['consumption'].min())
            }
            
        except Exception as e:
            print(f"Error loading analysis details: {e}")
            import traceback
            traceback.print_exc()
    
    response = AnalysisDetailResponse(
        **analysis.__dict__,
        anomalies=anomalies,
        statistics=statistics
    )
    
    return response


@router.delete("/{analysis_id}")
async def delete_analysis(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an analysis"""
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
            detail="Not authorized to delete this analysis"
        )
    
    # Delete results file
    if analysis.results_filepath and os.path.exists(analysis.results_filepath):
        os.remove(analysis.results_filepath)
    
    db.delete(analysis)
    db.commit()
    
    return {"message": "Analysis deleted successfully"}
