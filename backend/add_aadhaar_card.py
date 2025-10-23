"""
Migration script to add aadhaar_card_path column to users table
"""
import sys
from pathlib import Path

# Add parent directory to path
sys.path.append(str(Path(__file__).parent))

from sqlalchemy import text
from app.database import engine

def migrate():
    with engine.connect() as conn:
        print("Adding aadhaar_card_path column to users table...")
        
        try:
            # Add aadhaar_card_path column
            conn.execute(text("""
                ALTER TABLE users ADD COLUMN aadhaar_card_path VARCHAR(500)
            """))
            conn.commit()
            print("✅ Added aadhaar_card_path column")
        except Exception as e:
            if "duplicate column name" in str(e).lower():
                print("✅ Column already exists")
            else:
                print(f"❌ Error: {e}")
                raise
        
        print("\n✅ Migration completed successfully!")

if __name__ == "__main__":
    migrate()
