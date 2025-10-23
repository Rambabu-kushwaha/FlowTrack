"""
Add member_id column to users table
"""
import sys
import os
from datetime import datetime

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.models.user import User

print("Starting migration to add member_id column...")

# Create engine and session
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

try:
    # Check if column exists
    result = db.execute(text("PRAGMA table_info(users)"))
    columns = [row[1] for row in result]
    
    if 'member_id' not in columns:
        print("Adding member_id column...")
        db.execute(text("ALTER TABLE users ADD COLUMN member_id VARCHAR"))
        db.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_users_member_id ON users (member_id)"))
        db.commit()
        print("✅ member_id column added")
    else:
        print("✅ member_id column already exists")
    
    # Generate member IDs for existing approved members
    print("\nGenerating member IDs for existing approved members...")
    
    approved_members = db.query(User).filter(
        User.role == 'member',
        User.registration_status == 'approved',
        User.member_id == None
    ).order_by(User.approved_at).all()
    
    if approved_members:
        year = datetime.now().year
        
        # Find the highest existing member number for this year
        result = db.execute(text(f"SELECT member_id FROM users WHERE member_id LIKE 'FM-{year}-%' ORDER BY member_id DESC LIMIT 1"))
        last_member = result.fetchone()
        
        if last_member and last_member[0]:
            last_number = int(last_member[0].split('-')[-1])
        else:
            last_number = 0
        
        for idx, member in enumerate(approved_members, start=1):
            member_number = last_number + idx
            member.member_id = f"FM-{year}-{member_number:04d}"
            print(f"  {member.name} ({member.email}) -> {member.member_id}")
        
        db.commit()
        print(f"✅ Generated {len(approved_members)} member IDs")
    else:
        print("No approved members without member_id found")
    
    print("\n✅ Migration completed successfully!")

except Exception as e:
    print(f"❌ Error during migration: {e}")
    db.rollback()
    raise

finally:
    db.close()
