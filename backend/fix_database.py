import sqlite3
import os

# Connect to database
db_path = 'flowtrack.db'
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("Adding missing columns to data_uploads table...")

try:
    # Add customer_number column
    cursor.execute('ALTER TABLE data_uploads ADD COLUMN customer_number VARCHAR')
    print("✅ Added customer_number column")
except sqlite3.OperationalError as e:
    if "duplicate column name" in str(e):
        print("⚠️ customer_number column already exists")
    else:
        print(f"❌ Error adding customer_number: {e}")

try:
    # Add zip_code column
    cursor.execute('ALTER TABLE data_uploads ADD COLUMN zip_code VARCHAR')
    print("✅ Added zip_code column")
except sqlite3.OperationalError as e:
    if "duplicate column name" in str(e):
        print("⚠️ zip_code column already exists")
    else:
        print(f"❌ Error adding zip_code: {e}")

try:
    # Add category column
    cursor.execute('ALTER TABLE data_uploads ADD COLUMN category VARCHAR DEFAULT "household"')
    print("✅ Added category column")
except sqlite3.OperationalError as e:
    if "duplicate column name" in str(e):
        print("⚠️ category column already exists")
    else:
        print(f"❌ Error adding category: {e}")

# Commit changes
conn.commit()

# Verify columns
cursor.execute('PRAGMA table_info(data_uploads)')
columns = cursor.fetchall()
print("\n📋 Current columns in data_uploads table:")
for col in columns:
    print(f"  - {col[1]} ({col[2]})")

conn.close()
print("\n✅ Database migration completed!")
