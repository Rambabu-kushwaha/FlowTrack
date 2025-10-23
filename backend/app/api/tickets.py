"""
Anomaly Ticket Management API Endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user, get_current_active_admin
from app.models.user import User, AnomalyTicket, Customer, Meter, MeterReading, ActivityLog
from app.schemas.schemas import (
    AnomalyTicketCreate,
    AnomalyTicketUpdate,
    AnomalyTicketResponse
)

router = APIRouter()


# ============= Member Endpoints =============

@router.post("/tickets", response_model=AnomalyTicketResponse, status_code=status.HTTP_201_CREATED)
async def create_ticket(
    ticket_data: AnomalyTicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new anomaly ticket (Member only)"""
    
    # Verify customer exists
    customer = db.query(Customer).filter(Customer.id == ticket_data.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )
    
    # Verify meter if provided
    if ticket_data.meter_id:
        meter = db.query(Meter).filter(Meter.id == ticket_data.meter_id).first()
        if not meter or meter.customer_id != ticket_data.customer_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meter not found or doesn't belong to this customer"
            )
    
    # Create ticket
    new_ticket = AnomalyTicket(
        **ticket_data.dict(),
        reported_by=current_user.id,
        reported_by_name=current_user.name,
        reported_by_email=current_user.email
    )
    
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)
    
    # Log activity
    activity_log = ActivityLog(
        user_id=current_user.id,
        user_name=current_user.name,
        user_email=current_user.email,
        user_state=current_user.state,
        action_type="create",
        resource_type="ticket",
        resource_id=new_ticket.id,
        customer_id=ticket_data.customer_id,
        customer_number=ticket_data.customer_number,
        country=ticket_data.country,
        state=ticket_data.state,
        zip_code=ticket_data.zip_code,
        description=f"Created anomaly ticket: {ticket_data.title}",
        metadata={"severity": ticket_data.severity, "anomaly_type": ticket_data.anomaly_type}
    )
    db.add(activity_log)
    db.commit()
    
    return new_ticket


@router.get("/tickets", response_model=List[AnomalyTicketResponse])
async def get_member_tickets(
    status_filter: Optional[str] = Query(None, description="Filter by status"),
    severity: Optional[str] = Query(None, description="Filter by severity"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get tickets created by current member"""
    
    query = db.query(AnomalyTicket).filter(AnomalyTicket.reported_by == current_user.id)
    
    if status_filter:
        query = query.filter(AnomalyTicket.status == status_filter)
    
    if severity:
        query = query.filter(AnomalyTicket.severity == severity)
    
    # Filter by member's assigned state if not admin
    if current_user.role == "member" and current_user.state:
        query = query.filter(AnomalyTicket.state == current_user.state)
    
    tickets = query.order_by(AnomalyTicket.created_at.desc()).offset(skip).limit(limit).all()
    
    return tickets


@router.put("/tickets/{ticket_id}", response_model=AnomalyTicketResponse)
async def update_ticket(
    ticket_id: int,
    update_data: AnomalyTicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update/Close a ticket (Member can close their own tickets)"""
    
    ticket = db.query(AnomalyTicket).filter(AnomalyTicket.id == ticket_id).first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )
    
    # Members can only update their own tickets
    if current_user.role == "member" and ticket.reported_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own tickets"
        )
    
    # Update fields
    update_dict = update_data.dict(exclude_unset=True)
    
    for field, value in update_dict.items():
        setattr(ticket, field, value)
    
    # If status changed to resolved/closed, record resolution
    if update_data.status in ["resolved", "closed"] and not ticket.resolved_at:
        ticket.resolved_by = current_user.id
        ticket.resolved_at = datetime.utcnow()
    
    ticket.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(ticket)
    
    # Log activity
    activity_log = ActivityLog(
        user_id=current_user.id,
        user_name=current_user.name,
        user_email=current_user.email,
        user_state=current_user.state,
        action_type="update",
        resource_type="ticket",
        resource_id=ticket.id,
        customer_id=ticket.customer_id,
        customer_number=ticket.customer_number,
        country=ticket.country,
        state=ticket.state,
        description=f"Updated ticket: {ticket.title}",
        metadata={"status": ticket.status, "update_fields": list(update_dict.keys())}
    )
    db.add(activity_log)
    db.commit()
    
    return ticket


# ============= Admin Endpoints =============

@router.get("/admin/tickets", response_model=List[AnomalyTicketResponse])
async def get_all_tickets(
    state: Optional[str] = Query(None, description="Filter by state"),
    status_filter: Optional[str] = Query(None, description="Filter by status"),
    severity: Optional[str] = Query(None, description="Filter by severity"),
    priority: Optional[str] = Query(None, description="Filter by priority"),
    reported_by: Optional[int] = Query(None, description="Filter by reporter user ID"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get all tickets with filters (Admin only)"""
    
    query = db.query(AnomalyTicket)
    
    if state:
        query = query.filter(AnomalyTicket.state == state)
    
    if status_filter:
        query = query.filter(AnomalyTicket.status == status_filter)
    
    if severity:
        query = query.filter(AnomalyTicket.severity == severity)
    
    if priority:
        query = query.filter(AnomalyTicket.priority == priority)
    
    if reported_by:
        query = query.filter(AnomalyTicket.reported_by == reported_by)
    
    tickets = query.order_by(AnomalyTicket.created_at.desc()).offset(skip).limit(limit).all()
    
    return tickets


@router.get("/admin/tickets/state/{state}", response_model=List[AnomalyTicketResponse])
async def get_tickets_by_state(
    state: str,
    status_filter: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get all tickets for a specific state (Admin only)"""
    
    query = db.query(AnomalyTicket).filter(AnomalyTicket.state == state)
    
    if status_filter:
        query = query.filter(AnomalyTicket.status == status_filter)
    
    tickets = query.order_by(AnomalyTicket.created_at.desc()).all()
    
    return tickets


@router.put("/admin/tickets/{ticket_id}/review", response_model=AnomalyTicketResponse)
async def review_ticket(
    ticket_id: int,
    update_data: AnomalyTicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Review and update ticket status (Admin only)"""
    
    ticket = db.query(AnomalyTicket).filter(AnomalyTicket.id == ticket_id).first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )
    
    # Update fields
    update_dict = update_data.dict(exclude_unset=True)
    
    for field, value in update_dict.items():
        setattr(ticket, field, value)
    
    # If assigned, record assignment time
    if update_data.assigned_to and not ticket.assigned_at:
        ticket.assigned_at = datetime.utcnow()
    
    # If status changed to resolved/closed, record resolution
    if update_data.status in ["resolved", "closed"] and not ticket.resolved_at:
        ticket.resolved_by = current_user.id
        ticket.resolved_at = datetime.utcnow()
    
    ticket.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(ticket)
    
    # Log activity
    activity_log = ActivityLog(
        user_id=current_user.id,
        user_name=current_user.name,
        user_email=current_user.email,
        user_state=current_user.state,
        action_type="review",
        resource_type="ticket",
        resource_id=ticket.id,
        customer_id=ticket.customer_id,
        customer_number=ticket.customer_number,
        country=ticket.country,
        state=ticket.state,
        description=f"Reviewed ticket: {ticket.title}",
        metadata={"status": ticket.status, "update_fields": list(update_dict.keys())}
    )
    db.add(activity_log)
    db.commit()
    
    return ticket


@router.get("/admin/tickets/stats")
async def get_ticket_stats(
    state: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Get ticket statistics (Admin only)"""
    
    query = db.query(AnomalyTicket)
    
    if state:
        query = query.filter(AnomalyTicket.state == state)
    
    total_tickets = query.count()
    open_tickets = query.filter(AnomalyTicket.status == "open").count()
    in_progress_tickets = query.filter(AnomalyTicket.status == "in_progress").count()
    resolved_tickets = query.filter(AnomalyTicket.status == "resolved").count()
    
    # Severity breakdown
    severity_breakdown = db.query(
        AnomalyTicket.severity,
        func.count(AnomalyTicket.id)
    ).group_by(AnomalyTicket.severity).all()
    
    # Priority breakdown
    priority_breakdown = db.query(
        AnomalyTicket.priority,
        func.count(AnomalyTicket.id)
    ).group_by(AnomalyTicket.priority).all()
    
    return {
        "total_tickets": total_tickets,
        "open_tickets": open_tickets,
        "in_progress_tickets": in_progress_tickets,
        "resolved_tickets": resolved_tickets,
        "severity_breakdown": {sev: count for sev, count in severity_breakdown},
        "priority_breakdown": {pri: count for pri, count in priority_breakdown}
    }
