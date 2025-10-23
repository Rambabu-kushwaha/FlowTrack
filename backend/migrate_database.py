"""
Database Migration Script
Adds new columns and tables for location-based access control and document verification
"""

from sqlalchemy import create_engine, inspect, text
from app.core.config import settings
from app.core.database import Base, engine
from app.models.user import User, Customer, Meter, MeterReading, Alert

def migrate_database():
    """Add new columns to existing tables"""
    
    inspector = inspect(engine)
    
    # Check if users table exists
    if 'users' in inspector.get_table_names():
        print("Migrating users table...")
        
        # Get existing columns
        existing_columns = [col['name'] for col in inspector.get_columns('users')]
        
        # Add new columns if they don't exist
        with engine.connect() as conn:
            if 'phone' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN phone VARCHAR"))
                print("✅ Added phone column")
            
            if 'country' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN country VARCHAR"))
                print("✅ Added country column")
            
            if 'state' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN state VARCHAR"))
                print("✅ Added state column")
            
            if 'zip_code' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN zip_code VARCHAR"))
                print("✅ Added zip_code column")
            
            if 'house_no' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN house_no VARCHAR"))
                print("✅ Added house_no column")
            
            if 'aadhaar_number' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN aadhaar_number VARCHAR"))
                print("✅ Added aadhaar_number column")
            
            if 'employee_id_path' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN employee_id_path VARCHAR"))
                print("✅ Added employee_id_path column")
            
            if 'photo_path' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN photo_path VARCHAR"))
                print("✅ Added photo_path column")
            
            if 'registration_status' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN registration_status VARCHAR DEFAULT 'approved'"))
                print("✅ Added registration_status column")
            
            if 'approved_by' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN approved_by INTEGER"))
                print("✅ Added approved_by column")
            
            if 'approved_at' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN approved_at DATETIME"))
                print("✅ Added approved_at column")
            
            if 'rejection_reason' not in existing_columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN rejection_reason TEXT"))
                print("✅ Added rejection_reason column")
            
            # Update role from 'analyst' to 'member' for existing users
            conn.execute(text("UPDATE users SET role = 'member' WHERE role = 'analyst'"))
            print("✅ Updated analyst role to member")
            
            conn.commit()
    
    # Create new tables
    print("\nCreating new tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ All tables created/updated")
    
    print("\n✅ Migration completed successfully!")

if __name__ == "__main__":
    print("Starting database migration...")
    migrate_database()
