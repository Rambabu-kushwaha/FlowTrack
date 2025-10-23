"""
Member-specific API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User, Customer, Meter, MeterReading, ActivityLog
from app.schemas.schemas import CustomerResponse, MeterResponse
from datetime import datetime, timedelta

router = APIRouter(prefix="/members", tags=["members"])


@router.post("/customers")
async def add_customer(
    customer_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a new customer (Member only)"""
    
    if current_user.role != "member":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only members can add customers"
        )
    
    # Check if customer number already exists
    existing = db.query(Customer).filter(
        Customer.customer_number == customer_data['customer_number']
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Customer number {customer_data['customer_number']} already exists"
        )
    
    # Create customer in member's assigned area
    customer = Customer(
        customer_number=customer_data['customer_number'],
        name=customer_data['name'],
        email=customer_data.get('email'),
        phone=customer_data.get('phone'),
        country=customer_data['country'],
        state=customer_data['state'],
        zip_code=customer_data['zip_code'],
        house_no=customer_data.get('house_no'),
        full_address=customer_data.get('full_address'),
        category=customer_data.get('category', 'household')
    )
    
    db.add(customer)
    db.flush()
    
    # Add meter if meter_id provided
    if customer_data.get('meter_id'):
        meter = Meter(
            meter_id=customer_data['meter_id'],
            customer_id=customer.id,
            meter_type=customer_data.get('meter_type', 'smart'),
            installation_date=datetime.utcnow()
        )
        db.add(meter)
    
    # Log activity
    activity_log = ActivityLog(
        user_id=current_user.id,
        user_name=current_user.name,
        user_email=current_user.email,
        user_state=current_user.state,
        action_type="create",
        resource_type="customer",
        resource_id=customer.id,
        customer_id=customer.id,
        customer_number=customer.customer_number,
        country=customer.country,
        state=customer.state,
        zip_code=customer.zip_code,
        description=f"Added new customer: {customer.name}",
        extra_data={"category": customer.category}
    )
    db.add(activity_log)
    
    db.commit()
    db.refresh(customer)
    
    return {
        "message": f"Customer {customer.name} added successfully",
        "customer": {
            "id": customer.id,
            "customer_number": customer.customer_number,
            "name": customer.name,
            "state": customer.state
        }
    }


@router.get("/my-customers", response_model=List[CustomerResponse])
async def get_my_customers(
    query: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get customers in member's assigned state with optional search"""
    
    if current_user.role != "member":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only members can access this endpoint"
        )
    
    if not current_user.state:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Member does not have an assigned state"
        )
    
    # Base query - customers in member's assigned state
    base_query = db.query(Customer).filter(
        Customer.state == current_user.state,
        Customer.country == current_user.country
    )
    
    # Apply search if query provided
    if query:
        search_term = f"%{query}%"
        # Search by customer number, name, email, phone, or meter ID
        base_query = base_query.outerjoin(Meter).filter(
            (Customer.customer_number.ilike(search_term)) |
            (Customer.name.ilike(search_term)) |
            (Customer.email.ilike(search_term)) |
            (Customer.phone.ilike(search_term)) |
            (Meter.meter_id.ilike(search_term))
        )
    
    customers = base_query.order_by(Customer.name).all()
    
    return customers


@router.get("/my-area-stats")
async def get_my_area_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get statistics for member's assigned area"""
    
    if current_user.role != "member":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only members can access this endpoint"
        )
    
    # Count customers in member's state
    total_customers = db.query(Customer).filter(
        Customer.state == current_user.state
    ).count()
    
    # Count meters in member's state
    total_meters = db.query(Meter).join(Customer).filter(
        Customer.state == current_user.state
    ).count()
    
    # Count recent readings (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_readings = db.query(MeterReading).join(Meter).join(Customer).filter(
        Customer.state == current_user.state,
        MeterReading.timestamp >= seven_days_ago
    ).count()
    
    return {
        "state": current_user.state,
        "total_customers": total_customers,
        "total_meters": total_meters,
        "recent_readings": recent_readings
    }
