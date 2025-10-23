"""
Add sample customers for testing
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.models.user import User, Customer, Meter
from datetime import datetime

print("Adding sample customers...")

# Create engine and session
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

try:
    # Get the first approved member to use their state
    member = db.query(User).filter(
        User.role == 'member',
        User.registration_status == 'approved'
    ).first()
    
    if not member:
        print("❌ No approved members found. Please approve a member first.")
        sys.exit(1)
    
    print(f"Adding customers for state: {member.state}")
    
    # Check if customers already exist
    existing = db.query(Customer).filter(Customer.state == member.state).first()
    if existing:
        print(f"✅ Customers already exist for {member.state}")
        sys.exit(0)
    
    # Sample customers for the member's state
    sample_customers = [
        {
            "customer_number": "CUST-2025-001",
            "name": "Rajesh Kumar",
            "email": "rajesh.kumar@example.com",
            "phone": "+91-9876543210",
            "full_address": f"123 Main Street, {member.state}",
            "country": member.country,
            "state": member.state,
            "zip_code": member.zip_code,
            "category": "household"
        },
        {
            "customer_number": "CUST-2025-002",
            "name": "Priya Sharma",
            "email": "priya.sharma@example.com",
            "phone": "+91-9876543211",
            "full_address": f"456 Park Avenue, {member.state}",
            "country": member.country,
            "state": member.state,
            "zip_code": member.zip_code,
            "category": "household"
        },
        {
            "customer_number": "CUST-2025-003",
            "name": "Amit Patel Industries",
            "email": "contact@amitpatel.com",
            "phone": "+91-9876543212",
            "full_address": f"789 Industrial Area, {member.state}",
            "country": member.country,
            "state": member.state,
            "zip_code": member.zip_code,
            "category": "commercial"
        },
        {
            "customer_number": "CUST-2025-004",
            "name": "Sunita Verma",
            "email": "sunita.verma@example.com",
            "phone": "+91-9876543213",
            "full_address": f"321 Garden Road, {member.state}",
            "country": member.country,
            "state": member.state,
            "zip_code": member.zip_code,
            "category": "household"
        },
        {
            "customer_number": "CUST-2025-005",
            "name": "Tech Solutions Pvt Ltd",
            "email": "admin@techsolutions.com",
            "phone": "+91-9876543214",
            "full_address": f"555 Tech Park, {member.state}",
            "country": member.country,
            "state": member.state,
            "zip_code": member.zip_code,
            "category": "commercial"
        }
    ]
    
    for customer_data in sample_customers:
        customer = Customer(**customer_data)
        db.add(customer)
        db.flush()
        
        # Add a meter for each customer
        meter = Meter(
            meter_id=f"MTR-{customer.customer_number.split('-')[-1]}",
            customer_id=customer.id,
            meter_type="smart",
            installation_date=datetime(2024, 1, 1)
        )
        db.add(meter)
        
        print(f"  ✅ Added: {customer.name} ({customer.customer_number})")
    
    db.commit()
    print(f"\n✅ Added {len(sample_customers)} customers with meters for {member.state}")

except Exception as e:
    print(f"❌ Error: {e}")
    db.rollback()
    raise
finally:
    db.close()
