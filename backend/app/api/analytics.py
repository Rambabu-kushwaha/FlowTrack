"""
Analytics API Endpoints for Admin Dashboard
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import List, Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_user, get_current_active_admin
from app.models.user import (
    User, Customer, Meter, MeterReading, AnomalyTicket, 
    ActivityLog, Alert
)
from app.schemas.schemas import (
    StateAnalytics,
    CustomerAnalytics,
    CountryAnalytics,
    TimeSeriesData,
    TimeSeriesDataPoint,
    ActivityLogResponse,
    MeterReadingResponse
)

router = APIRouter()


@router.get("/analytics/state/{state}", response_model=StateAnalytics)
async def get_state_analytics(
    state: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get comprehensive analytics for a specific state (Admin only)"""
    
    # Get customers in this state
    customers = db.query(Customer).filter(
        and_(Customer.state == state, Customer.is_active == True)
    ).all()
    
    customer_ids = [c.id for c in customers]
    
    # Get meters for these customers
    meters = db.query(Meter).filter(
        and_(Meter.customer_id.in_(customer_ids), Meter.is_active == True)
    ).all()
    
    meter_ids = [m.id for m in meters]
    
    # Get readings
    total_readings = db.query(func.count(MeterReading.id)).filter(
        MeterReading.meter_id.in_(meter_ids)
    ).scalar() or 0
    
    # Get anomalies
    total_anomalies = db.query(func.count(MeterReading.id)).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.is_anomaly == True
        )
    ).scalar() or 0
    
    anomaly_percentage = (total_anomalies / total_readings * 100) if total_readings > 0 else 0
    
    # Get tickets
    total_tickets = db.query(func.count(AnomalyTicket.id)).filter(
        AnomalyTicket.state == state
    ).scalar() or 0
    
    open_tickets = db.query(func.count(AnomalyTicket.id)).filter(
        and_(AnomalyTicket.state == state, AnomalyTicket.status == "open")
    ).scalar() or 0
    
    resolved_tickets = db.query(func.count(AnomalyTicket.id)).filter(
        and_(AnomalyTicket.state == state, AnomalyTicket.status == "resolved")
    ).scalar() or 0
    
    # Get consumption statistics
    consumption_stats = db.query(
        func.avg(MeterReading.consumption),
        func.sum(MeterReading.consumption)
    ).filter(MeterReading.meter_id.in_(meter_ids)).first()
    
    avg_consumption = float(consumption_stats[0]) if consumption_stats[0] else 0
    total_consumption = float(consumption_stats[1]) if consumption_stats[1] else 0
    
    # Top anomaly types
    anomaly_types = db.query(
        MeterReading.anomaly_type,
        func.count(MeterReading.id)
    ).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.is_anomaly == True,
            MeterReading.anomaly_type.isnot(None)
        )
    ).group_by(MeterReading.anomaly_type).all()
    
    top_anomaly_types = {atype: count for atype, count in anomaly_types}
    
    # Severity distribution
    severity_dist = db.query(
        MeterReading.severity,
        func.count(MeterReading.id)
    ).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.is_anomaly == True,
            MeterReading.severity.isnot(None)
        )
    ).group_by(MeterReading.severity).all()
    
    severity_distribution = {sev: count for sev, count in severity_dist}
    
    # Recent activities in this state
    recent_activities = db.query(ActivityLog).filter(
        ActivityLog.state == state
    ).order_by(ActivityLog.timestamp.desc()).limit(10).all()
    
    # Time series summary (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    daily_stats = db.query(
        func.date(MeterReading.timestamp).label('date'),
        func.count(MeterReading.id).label('total'),
        func.sum(func.cast(MeterReading.is_anomaly, func.Integer)).label('anomalies')
    ).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.timestamp >= thirty_days_ago
        )
    ).group_by(func.date(MeterReading.timestamp)).all()
    
    time_series_summary = {
        "last_30_days": [
            {
                "date": str(stat.date),
                "total_readings": stat.total,
                "anomalies": stat.anomalies
            }
            for stat in daily_stats
        ]
    }
    
    # Get country (assuming all customers in state have same country)
    country = customers[0].country if customers else "India"
    
    return StateAnalytics(
        state=state,
        country=country,
        total_customers=len(customers),
        total_meters=len(meters),
        total_readings=total_readings,
        total_anomalies=total_anomalies,
        anomaly_percentage=round(anomaly_percentage, 2),
        total_tickets=total_tickets,
        open_tickets=open_tickets,
        resolved_tickets=resolved_tickets,
        avg_consumption=round(avg_consumption, 2),
        total_consumption=round(total_consumption, 2),
        top_anomaly_types=top_anomaly_types,
        severity_distribution=severity_distribution,
        recent_activities=recent_activities,
        time_series_summary=time_series_summary
    )


@router.get("/analytics/state/{state}/timeseries")
async def get_state_timeseries(
    state: str,
    limit: int = Query(default=100, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get time series data for a specific state (Admin only)"""
    
    # Get customers in this state
    customers = db.query(Customer).filter(
        and_(Customer.state == state, Customer.is_active == True)
    ).all()
    
    customer_ids = [c.id for c in customers]
    
    # Get meters for these customers
    meters = db.query(Meter).filter(
        and_(Meter.customer_id.in_(customer_ids), Meter.is_active == True)
    ).all()
    
    meter_ids = [m.id for m in meters]
    
    if not meter_ids:
        return {"time_series": []}
    
    # Get recent readings with anomaly info
    readings = db.query(MeterReading).filter(
        MeterReading.meter_id.in_(meter_ids)
    ).order_by(MeterReading.timestamp.desc()).limit(limit).all()
    
    # Format as time series data
    time_series = []
    for reading in reversed(readings):  # Reverse to get chronological order
        time_series.append({
            "timestamp": reading.timestamp.isoformat(),
            "consumption": float(reading.consumption),
            "is_anomaly": reading.is_anomaly or False,
            "anomaly_type": reading.anomaly_type,
            "severity": reading.severity
        })
    
    return {"time_series": time_series}


@router.get("/analytics/country", response_model=CountryAnalytics)
async def get_country_analytics(
    country: str = Query(default="India"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get comprehensive analytics for entire country (Admin only)"""
    
    # Get all states in country
    states = db.query(Customer.state).filter(Customer.country == country).distinct().all()
    state_list = [s[0] for s in states]
    
    # Get all customers
    customers = db.query(Customer).filter(
        and_(Customer.country == country, Customer.is_active == True)
    ).all()
    
    customer_ids = [c.id for c in customers]
    
    # Get meters
    meters = db.query(Meter).filter(
        and_(Meter.customer_id.in_(customer_ids), Meter.is_active == True)
    ).all()
    
    meter_ids = [m.id for m in meters]
    
    # Get readings
    total_readings = db.query(func.count(MeterReading.id)).filter(
        MeterReading.meter_id.in_(meter_ids)
    ).scalar() or 0
    
    # Get anomalies
    total_anomalies = db.query(func.count(MeterReading.id)).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.is_anomaly == True
        )
    ).scalar() or 0
    
    anomaly_percentage = (total_anomalies / total_readings * 100) if total_readings > 0 else 0
    
    # Get tickets
    total_tickets = db.query(func.count(AnomalyTicket.id)).filter(
        AnomalyTicket.country == country
    ).scalar() or 0
    
    open_tickets = db.query(func.count(AnomalyTicket.id)).filter(
        and_(AnomalyTicket.country == country, AnomalyTicket.status == "open")
    ).scalar() or 0
    
    resolved_tickets = db.query(func.count(AnomalyTicket.id)).filter(
        and_(AnomalyTicket.country == country, AnomalyTicket.status == "resolved")
    ).scalar() or 0
    
    # Total consumption
    total_consumption = db.query(func.sum(MeterReading.consumption)).filter(
        MeterReading.meter_id.in_(meter_ids)
    ).scalar() or 0
    
    # Anomaly trends (last 12 months)
    twelve_months_ago = datetime.utcnow() - timedelta(days=365)
    monthly_anomalies = db.query(
        func.strftime('%Y-%m', MeterReading.timestamp).label('month'),
        func.count(MeterReading.id).label('count')
    ).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.is_anomaly == True,
            MeterReading.timestamp >= twelve_months_ago
        )
    ).group_by('month').all()
    
    anomaly_trends = {month: count for month, count in monthly_anomalies}
    
    # Severity distribution
    severity_dist = db.query(
        MeterReading.severity,
        func.count(MeterReading.id)
    ).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.is_anomaly == True,
            MeterReading.severity.isnot(None)
        )
    ).group_by(MeterReading.severity).all()
    
    severity_distribution = {sev: count for sev, count in severity_dist}
    
    # Get analytics for each state (limited data for performance)
    state_breakdown = []
    for state in state_list[:10]:  # Limit to first 10 states for performance
        try:
            state_analytics = await get_state_analytics(state, db, current_user)
            state_breakdown.append(state_analytics)
        except:
            pass
    
    return CountryAnalytics(
        country=country,
        total_states=len(state_list),
        total_customers=len(customers),
        total_meters=len(meters),
        total_readings=total_readings,
        total_anomalies=total_anomalies,
        anomaly_percentage=round(anomaly_percentage, 2),
        total_tickets=total_tickets,
        open_tickets=open_tickets,
        resolved_tickets=resolved_tickets,
        total_consumption=float(total_consumption),
        state_breakdown=state_breakdown,
        anomaly_trends=anomaly_trends,
        severity_distribution=severity_distribution
    )


@router.get("/analytics/customer/{customer_id}", response_model=CustomerAnalytics)
async def get_customer_analytics(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get comprehensive analytics for a specific customer"""
    
    # Get customer
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )
    
    # Check if member has access to this customer's state
    if current_user.role == "member" and current_user.state != customer.state:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this customer's data"
        )
    
    # Get meters
    meters = db.query(Meter).filter(Meter.customer_id == customer_id).all()
    meter_ids = [m.id for m in meters]
    
    # Get readings
    total_readings = db.query(func.count(MeterReading.id)).filter(
        MeterReading.meter_id.in_(meter_ids)
    ).scalar() or 0
    
    # Get anomalies
    total_anomalies = db.query(func.count(MeterReading.id)).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.is_anomaly == True
        )
    ).scalar() or 0
    
    anomaly_percentage = (total_anomalies / total_readings * 100) if total_readings > 0 else 0
    
    # Get tickets
    open_tickets = db.query(func.count(AnomalyTicket.id)).filter(
        and_(
            AnomalyTicket.customer_id == customer_id,
            AnomalyTicket.status == "open"
        )
    ).scalar() or 0
    
    resolved_tickets = db.query(func.count(AnomalyTicket.id)).filter(
        and_(
            AnomalyTicket.customer_id == customer_id,
            AnomalyTicket.status == "resolved"
        )
    ).scalar() or 0
    
    # Consumption statistics
    consumption_stats = db.query(
        func.avg(MeterReading.consumption),
        func.sum(MeterReading.consumption)
    ).filter(MeterReading.meter_id.in_(meter_ids)).first()
    
    avg_consumption = float(consumption_stats[0]) if consumption_stats[0] else 0
    total_consumption = float(consumption_stats[1]) if consumption_stats[1] else 0
    
    # Recent anomalies
    recent_anomalies = db.query(MeterReading).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.is_anomaly == True
        )
    ).order_by(MeterReading.timestamp.desc()).limit(20).all()
    
    # Recent tickets
    recent_tickets = db.query(AnomalyTicket).filter(
        AnomalyTicket.customer_id == customer_id
    ).order_by(AnomalyTicket.created_at.desc()).limit(10).all()
    
    # Time series data (last 90 days)
    ninety_days_ago = datetime.utcnow() - timedelta(days=90)
    time_series_readings = db.query(MeterReading).filter(
        and_(
            MeterReading.meter_id.in_(meter_ids),
            MeterReading.timestamp >= ninety_days_ago
        )
    ).order_by(MeterReading.timestamp).all()
    
    time_series_data = [
        TimeSeriesDataPoint(
            timestamp=reading.timestamp,
            consumption=reading.consumption,
            is_anomaly=reading.is_anomaly,
            anomaly_score=reading.anomaly_score,
            anomaly_type=reading.anomaly_type
        )
        for reading in time_series_readings
    ]
    
    return CustomerAnalytics(
        customer_id=customer.id,
        customer_number=customer.customer_number,
        customer_name=customer.name,
        country=customer.country,
        state=customer.state,
        zip_code=customer.zip_code,
        category=customer.category,
        total_meters=len(meters),
        total_readings=total_readings,
        total_anomalies=total_anomalies,
        anomaly_percentage=round(anomaly_percentage, 2),
        open_tickets=open_tickets,
        resolved_tickets=resolved_tickets,
        avg_consumption=round(avg_consumption, 2),
        total_consumption=round(total_consumption, 2),
        recent_anomalies=recent_anomalies,
        recent_tickets=recent_tickets,
        time_series_data=time_series_data
    )


@router.get("/activity-logs", response_model=List[ActivityLogResponse])
async def get_activity_logs(
    state: Optional[str] = Query(None),
    user_id: Optional[int] = Query(None),
    action_type: Optional[str] = Query(None),
    resource_type: Optional[str] = Query(None),
    days: int = Query(30, ge=1, le=365),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get activity logs with filters"""
    
    query = db.query(ActivityLog)
    
    # Members can only see their own activities
    if current_user.role == "member":
        query = query.filter(ActivityLog.user_id == current_user.id)
    
    # Apply filters
    if state:
        query = query.filter(ActivityLog.state == state)
    
    if user_id and current_user.role == "admin":
        query = query.filter(ActivityLog.user_id == user_id)
    
    if action_type:
        query = query.filter(ActivityLog.action_type == action_type)
    
    if resource_type:
        query = query.filter(ActivityLog.resource_type == resource_type)
    
    # Time filter
    since_date = datetime.utcnow() - timedelta(days=days)
    query = query.filter(ActivityLog.timestamp >= since_date)
    
    activities = query.order_by(ActivityLog.timestamp.desc()).offset(skip).limit(limit).all()
    
    return activities


@router.get("/time-series/{meter_id}", response_model=TimeSeriesData)
async def get_meter_time_series(
    meter_id: str,
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get time series data for a specific meter"""
    
    # Get meter
    meter = db.query(Meter).filter(Meter.meter_id == meter_id).first()
    
    if not meter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Meter not found"
        )
    
    # Get customer for access check
    customer = db.query(Customer).filter(Customer.id == meter.customer_id).first()
    
    # Check access
    if current_user.role == "member" and current_user.state != customer.state:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this meter's data"
        )
    
    # Get readings
    since_date = datetime.utcnow() - timedelta(days=days)
    readings = db.query(MeterReading).filter(
        and_(
            MeterReading.meter_id == meter.id,
            MeterReading.timestamp >= since_date
        )
    ).order_by(MeterReading.timestamp).all()
    
    data_points = [
        TimeSeriesDataPoint(
            timestamp=r.timestamp,
            consumption=r.consumption,
            is_anomaly=r.is_anomaly,
            anomaly_score=r.anomaly_score,
            anomaly_type=r.anomaly_type
        )
        for r in readings
    ]
    
    # Calculate statistics
    consumptions = [r.consumption for r in readings]
    anomalies = [r for r in readings if r.is_anomaly]
    
    statistics = {
        "total_readings": len(readings),
        "avg_consumption": sum(consumptions) / len(consumptions) if consumptions else 0,
        "min_consumption": min(consumptions) if consumptions else 0,
        "max_consumption": max(consumptions) if consumptions else 0,
        "std_consumption": 0  # Can add proper calculation if needed
    }
    
    # Anomaly summary
    anomaly_types = {}
    for anomaly in anomalies:
        if anomaly.anomaly_type:
            anomaly_types[anomaly.anomaly_type] = anomaly_types.get(anomaly.anomaly_type, 0) + 1
    
    anomaly_summary = {
        "total_anomalies": len(anomalies),
        "anomaly_percentage": (len(anomalies) / len(readings) * 100) if readings else 0,
        "types": anomaly_types
    }
    
    return TimeSeriesData(
        meter_id=meter_id,
        customer_number=customer.customer_number,
        data_points=data_points,
        statistics=statistics,
        anomaly_summary=anomaly_summary
    )


@router.get("/analytics/meter")
async def get_meter_analytics(
    meter_id: str = Query(..., description="Meter ID to search for"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get analytics for a specific meter by meter_id (Admin only)"""
    
    # Find meter by meter_id
    meter = db.query(Meter).filter(Meter.meter_id == meter_id).first()
    
    if not meter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Meter with ID '{meter_id}' not found"
        )
    
    # Get customer details
    customer = db.query(Customer).filter(Customer.id == meter.customer_id).first()
    
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found for this meter"
        )
    
    # Get meter readings
    readings = db.query(MeterReading).filter(
        MeterReading.meter_id == meter.id
    ).order_by(MeterReading.timestamp.desc()).limit(100).all()
    
    total_readings = len(readings)
    
    # Get anomalies
    anomalies = [r for r in readings if r.is_anomaly]
    total_anomalies = len(anomalies)
    anomaly_percentage = (total_anomalies / total_readings * 100) if total_readings > 0 else 0
    
    # Get tickets for this meter
    tickets = db.query(AnomalyTicket).filter(
        AnomalyTicket.meter_id == meter.id
    ).all()
    
    total_tickets = len(tickets)
    open_tickets = sum(1 for t in tickets if t.status == "open")
    
    # Consumption statistics
    consumptions = [r.consumption for r in readings if r.consumption is not None]
    
    avg_consumption = sum(consumptions) / len(consumptions) if consumptions else 0
    min_consumption = min(consumptions) if consumptions else 0
    max_consumption = max(consumptions) if consumptions else 0
    
    # Time series data
    time_series = []
    for reading in reversed(readings[-30:]):  # Last 30 readings
        time_series.append({
            "timestamp": reading.timestamp.isoformat() if reading.timestamp else None,
            "consumption": reading.consumption,
            "is_anomaly": reading.is_anomaly
        })
    
    return {
        "meter_id": meter.meter_id,
        "meter_type": meter.meter_type,
        "customer_number": customer.customer_number,
        "customer_name": customer.name,
        "customer_category": customer.category,
        "location": {
            "state": customer.state,
            "country": customer.country,
            "zip_code": customer.zip_code
        },
        "total_meters": 1,
        "total_readings": total_readings,
        "total_anomalies": total_anomalies,
        "anomaly_percentage": round(anomaly_percentage, 2),
        "open_tickets": open_tickets,
        "consumption_stats": {
            "average": round(avg_consumption, 2),
            "minimum": round(min_consumption, 2),
            "maximum": round(max_consumption, 2)
        },
        "time_series": time_series,
        "recent_tickets": [
            {
                "id": t.id,
                "title": t.title,
                "status": t.status,
                "severity": t.severity,
                "created_at": t.created_at.isoformat() if t.created_at else None
            }
            for t in sorted(tickets, key=lambda x: x.created_at, reverse=True)[:5]
        ]
    }
