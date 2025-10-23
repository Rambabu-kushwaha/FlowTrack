"""
Admin API Endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_active_admin
from app.models.user import User, DataUpload, Analysis, Report, AuditLog, Customer, Meter, Alert
from app.schemas.schemas import (
    SystemSearchQuery,
    SystemSearchResponse,
    DataUploadResponse,
    AnalysisResponse,
    DashboardStats,
    UserResponse,
    PendingUserResponse,
    RegistrationApproval,
    CustomerResponse,
    AlertResponse
)

router = APIRouter()


@router.post("/search", response_model=SystemSearchResponse)
async def search_by_system_id(
    query: SystemSearchQuery,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Search all data by System ID / Meter ID (Admin only)"""
    
    # Query uploads
    uploads_query = db.query(DataUpload).filter(
        DataUpload.system_id == query.system_id
    )
    
    if query.start_date:
        uploads_query = uploads_query.filter(
            DataUpload.uploaded_at >= query.start_date
        )
    
    if query.end_date:
        uploads_query = uploads_query.filter(
            DataUpload.uploaded_at <= query.end_date
        )
    
    uploads = uploads_query.all()
    
    # Get all analyses for these uploads
    upload_ids = [u.id for u in uploads]
    analyses = db.query(Analysis).filter(
        Analysis.upload_id.in_(upload_ids)
    ).all() if upload_ids else []
    
    # Calculate totals
    total_anomalies = sum(a.anomalies_detected for a in analyses if a.status == "completed")
    
    # Search for customers with matching meter_id
    customers = []
    meter = db.query(Meter).filter(Meter.meter_id == query.system_id).first()
    if meter:
        customer = db.query(Customer).filter(Customer.id == meter.customer_id).first()
        if customer:
            customers.append(customer)
    
    return SystemSearchResponse(
        system_id=query.system_id,
        uploads=[DataUploadResponse.from_orm(u) for u in uploads],
        analyses=[AnalysisResponse.from_orm(a) for a in analyses],
        customers=[CustomerResponse.from_orm(c) for c in customers],
        total_uploads=len(uploads),
        total_analyses=len(analyses),
        total_anomalies=total_anomalies
    )


@router.get("/stats", response_model=DashboardStats)
async def get_admin_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get overall system statistics (Admin only)"""
    
    total_uploads = db.query(DataUpload).count()
    total_analyses = db.query(Analysis).count()
    
    # Get total anomalies from completed analyses
    completed_analyses = db.query(Analysis).filter(
        Analysis.status == "completed"
    ).all()
    total_anomalies = sum(a.anomalies_detected for a in completed_analyses)
    
    total_reports = db.query(Report).count()
    
    # Get recent analyses
    recent_analyses = db.query(Analysis).order_by(
        Analysis.started_at.desc()
    ).limit(10).all()
    
    # Calculate anomaly trends (last 7 days)
    from datetime import timedelta
    trends = {}
    for i in range(7):
        day = datetime.utcnow() - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        
        day_analyses = db.query(Analysis).filter(
            Analysis.started_at >= day_start,
            Analysis.started_at < day_end,
            Analysis.status == "completed"
        ).all()
        
        day_anomalies = sum(a.anomalies_detected for a in day_analyses)
        trends[day_start.strftime("%Y-%m-%d")] = day_anomalies
    
    return DashboardStats(
        total_uploads=total_uploads,
        total_analyses=total_analyses,
        total_anomalies=total_anomalies,
        total_reports=total_reports,
        recent_analyses=[AnalysisResponse.from_orm(a) for a in recent_analyses],
        anomaly_trends=trends
    )


@router.get("/audit-logs")
async def get_audit_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin),
    skip: int = 0,
    limit: int = 100
):
    """Get audit logs (Admin only)"""
    
    logs = db.query(AuditLog).order_by(
        AuditLog.timestamp.desc()
    ).offset(skip).limit(limit).all()
    
    return logs


@router.get("/all-analyses", response_model=List[AnalysisResponse])
async def get_all_analyses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin),
    skip: int = 0,
    limit: int = 100
):
    """Get all analyses across all users (Admin only)"""
    
    analyses = db.query(Analysis).order_by(
        Analysis.started_at.desc()
    ).offset(skip).limit(limit).all()
    
    return analyses


@router.get("/all-uploads", response_model=List[DataUploadResponse])
async def get_all_uploads(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin),
    skip: int = 0,
    limit: int = 100
):
    """Get all uploads across all users (Admin only)"""
    
    uploads = db.query(DataUpload).order_by(
        DataUpload.uploaded_at.desc()
    ).offset(skip).limit(limit).all()
    
    return uploads


# ============= NEW FEATURES: Registration Approval & Location Management =============

from sqlalchemy import or_, and_
from typing import Optional
from app.schemas.schemas import (
    PendingUserResponse,
    RegistrationApproval,
    CustomerResponse,
    CustomerCreate,
    MeterResponse,
    AlertResponse
)


@router.get("/pending-registrations", response_model=List[PendingUserResponse])
async def get_pending_registrations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get all pending user registrations (Admin only)"""
    pending_users = db.query(User).filter(
        User.registration_status == "pending"
    ).order_by(User.created_at.desc()).all()
    
    return pending_users


@router.post("/approve-registration")
async def approve_registration(
    approval_data: RegistrationApproval,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Approve or reject user registration (Admin only)"""
    
    user = db.query(User).filter(User.id == approval_data.user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if user.registration_status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"User registration is already {user.registration_status}"
        )
    
    if approval_data.approved:
        user.registration_status = "approved"
        user.is_active = True
        user.is_verified = True
        user.approved_by = current_user.id
        user.approved_at = datetime.utcnow()
        
        # Generate unique member ID (FM-YYYY-NNNN format)
        year = datetime.utcnow().year
        # Find the highest member number for this year
        last_member = db.query(User).filter(
            User.member_id.like(f"FM-{year}-%")
        ).order_by(User.member_id.desc()).first()
        
        if last_member and last_member.member_id:
            last_number = int(last_member.member_id.split('-')[-1])
            new_number = last_number + 1
        else:
            new_number = 1
        
        user.member_id = f"FM-{year}-{new_number:04d}"
        
        # Assign location access
        if approval_data.country:
            user.country = approval_data.country
        if approval_data.state:
            user.state = approval_data.state
        if approval_data.zip_code:
            user.zip_code = approval_data.zip_code
        if approval_data.house_no:
            user.house_no = approval_data.house_no
        
        message = f"User {user.name} approved successfully with Member ID: {user.member_id}"
    else:
        user.registration_status = "rejected"
        user.is_active = False
        user.rejection_reason = approval_data.rejection_reason
        message = f"User {user.name} rejected"
    
    db.commit()
    
    # Log action
    log = AuditLog(
        user_id=current_user.id,
        action="registration_approval",
        resource_type="user",
        resource_id=user.id,
        details=f"{'Approved' if approval_data.approved else 'Rejected'}: {user.email}"
    )
    db.add(log)
    db.commit()
    
    return {"message": message}


@router.get("/customers", response_model=List[CustomerResponse])
async def get_customers(
    country: Optional[str] = None,
    state: Optional[str] = None,
    zip_code: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get customers with location filters (Admin only)"""
    
    query = db.query(Customer)
    
    if country:
        query = query.filter(Customer.country == country)
    if state:
        query = query.filter(Customer.state == state)
    if zip_code:
        query = query.filter(Customer.zip_code == zip_code)
    
    customers = query.offset(skip).limit(limit).all()
    return customers


@router.get("/search/customer")
async def search_customer(
    query: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Search customers by number, name, or meter ID (Admin only)"""
    
    # Search in customers
    customers = db.query(Customer).filter(
        or_(
            Customer.customer_number.ilike(f"%{query}%"),
            Customer.name.ilike(f"%{query}%")
        )
    ).limit(50).all()
    
    # Search in meters
    meters = db.query(Meter).filter(
        Meter.meter_id.ilike(f"%{query}%")
    ).limit(50).all()
    
    return {
        "customers": [CustomerResponse.from_orm(c) for c in customers],
        "meters": [MeterResponse.from_orm(m) for m in meters]
    }


@router.get("/alerts", response_model=List[AlertResponse])
async def get_alerts(
    severity: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get alerts (Admin only)"""
    
    query = db.query(Alert)
    
    if severity:
        query = query.filter(Alert.severity == severity)
    if status:
        query = query.filter(Alert.status == status)
    
    alerts = query.order_by(Alert.created_at.desc()).offset(skip).limit(limit).all()
    return alerts


@router.get("/statistics/overview")
async def get_admin_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get overall system statistics (Admin only)"""
    
    total_users = db.query(User).count()
    pending_registrations = db.query(User).filter(User.registration_status == "pending").count()
    active_members = db.query(User).filter(
        and_(User.role == "member", User.is_active == True)
    ).count()
    total_customers = db.query(Customer).count()
    total_meters = db.query(Meter).count()
    active_alerts = db.query(Alert).filter(Alert.status == "new").count()
    
    return {
        "total_users": total_users,
        "pending_registrations": pending_registrations,
        "active_members": active_members,
        "total_customers": total_customers,
        "total_meters": total_meters,
        "active_alerts": active_alerts
    }


@router.get("/users", response_model=List[UserResponse])
async def get_all_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get all users (Admin only)"""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return users


@router.get("/search-members")
async def search_members(
    query: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Search members by name, email, or member ID (Admin only)"""
    
    # Search in approved members only
    members = db.query(User).filter(
        and_(
            User.role == "member",
            User.registration_status == "approved",
            or_(
                User.name.ilike(f"%{query}%"),
                User.email.ilike(f"%{query}%"),
                User.member_id.ilike(f"%{query}%")
            )
        )
    ).order_by(User.name).all()
    
    return members


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Delete a user (Admin only)"""
    # Prevent admin from deleting themselves
    if user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account"
        )
    
    # Find the user
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Log the deletion
    log = AuditLog(
        user_id=current_user.id,
        action="delete_user",
        resource_type="user",
        resource_id=user_id,
        details=f"Deleted user: {user.name} ({user.email})"
    )
    db.add(log)
    
    # Delete the user
    db.delete(user)
    db.commit()
    
    return {"message": f"User {user.name} has been deleted successfully"}


@router.put("/users/{user_id}/location")
async def update_user_location(
    user_id: int,
    location_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Update user's assigned location (Admin only)"""
    
    # Find the user
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Store old values for audit log
    old_location = f"{user.state}, {user.zip_code}"
    
    # Update location
    user.country = location_data.get('country', 'India')
    user.state = location_data.get('state')
    user.zip_code = location_data.get('zip_code')
    user.house_no = location_data.get('house_no')
    
    # Log the update
    new_location = f"{user.state}, {user.zip_code}"
    log = AuditLog(
        user_id=current_user.id,
        action="update_user_location",
        resource_type="user",
        resource_id=user_id,
        details=f"Updated location for {user.name} from '{old_location}' to '{new_location}'"
    )
    db.add(log)
    db.commit()
    db.refresh(user)
    
    return {
        "message": f"Location updated successfully for {user.name}",
        "user": {
            "id": user.id,
            "name": user.name,
            "state": user.state,
            "zip_code": user.zip_code,
            "house_no": user.house_no
        }
    }



