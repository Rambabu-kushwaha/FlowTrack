"""
Database Migration Script - Add Anomaly Tickets and Activity Logs
Run this script to update the database schema with new tables
"""

import sys
import os
from pathlib import Path

# Add parent directory to path
sys.path.append(str(Path(__file__).parent))

from sqlalchemy import create_engine, inspect
from app.core.config import settings
from app.core.database import Base
from app.models.user import (
    User, DataUpload, Analysis, Report, Customer, Meter, 
    MeterReading, Alert, AuditLog, AnomalyTicket, ActivityLog
)

def main():
    print("🔧 Starting database migration...")
    
    # Create engine
    engine = create_engine(settings.DATABASE_URL)
    
    # Get inspector to check existing tables
    inspector = inspect(engine)
    existing_tables = inspector.get_table_names()
    
    print(f"📊 Found {len(existing_tables)} existing tables")
    
    # Create all tables (will skip existing ones)
    Base.metadata.create_all(bind=engine)
    
    # Check new tables
    inspector = inspect(engine)
    new_tables = inspector.get_table_names()
    
    added_tables = set(new_tables) - set(existing_tables)
    
    if added_tables:
        print(f"✅ Successfully added {len(added_tables)} new tables:")
        for table in added_tables:
            print(f"   - {table}")
    else:
        print("✅ All tables already exist, schema is up to date")
    
    # Verify specific new tables
    required_tables = ['anomaly_tickets', 'activity_logs']
    for table in required_tables:
        if table in new_tables:
            print(f"✓ {table} table is ready")
        else:
            print(f"✗ WARNING: {table} table was not created")
    
    print("\n🎉 Migration completed successfully!")

if __name__ == "__main__":
    main()
