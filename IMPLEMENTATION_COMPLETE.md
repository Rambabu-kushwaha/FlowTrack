# 🎯 FlowTrack - Complete Feature Implementation Guide

## ✅ PHASE 1 COMPLETE: Database Schema & Backend API

### 🗄️ New Database Tables

#### 1. **Users Table - Enhanced**
```
New Fields Added:
- phone: User contact number
- country: Location hierarchy level 1
- state: Location hierarchy level 2
- zip_code: Location hierarchy level 3
- house_no: Location hierarchy level 4 (optional)
- aadhaar_number: Government ID (for members)
- employee_id_path: Uploaded employee card document
- photo_path: Uploaded user photo
- registration_status: pending | approved | rejected
- approved_by: Admin ID who approved
- approved_at: Approval timestamp
- rejection_reason: Reason for rejection
```

#### 2. **Customers Table** (NEW)
```
- id: Primary key
- customer_number: Unique customer identifier
- name: Customer name
- phone, email: Contact info
- country, state, zip_code, house_no: Location
- full_address: Complete address
- category: household | commercial | industrial | mills
- is_active: Status
- created_at, updated_at: Timestamps
```

#### 3. **Meters Table** (NEW)
```
- id: Primary key
- customer_id: Foreign key to customers
- meter_id: Unique meter identifier
- meter_type: single-phase | three-phase
- installation_date: When installed
- is_active: Status
- last_reading_date: Most recent reading
- created_at, updated_at: Timestamps
```

#### 4. **Meter Readings Table** (NEW)
```
- id: Primary key
- meter_id: Foreign key to meters
- timestamp: Reading datetime
- consumption: Energy usage value
- is_anomaly: Anomaly detected flag
- anomaly_score: ML confidence score
- anomaly_type: spike | drop | theft
- severity: low | medium | high | critical
- review_status: new | under_review | resolved | false_positive
- reviewed_by: User who reviewed
- reviewed_at, review_notes: Review details
- created_at: Timestamp
```

#### 5. **Alerts Table** (NEW)
```
- id: Primary key
- alert_type: anomaly | system | maintenance
- severity: low | medium | high | critical
- title, message: Alert content
- meter_id, customer_number: Related entities
- country, state, zip_code: Location targeting
- status: new | sent | acknowledged | resolved
- sent_to: JSON list of user IDs
- created_at, acknowledged_at, resolved_at: Timestamps
```

### 🔌 New API Endpoints

#### Registration & Approval
```
POST /api/auth/register
- Enhanced with location and document fields
- Status: pending for members, approved for admin

POST /api/auth/register-with-documents
- FormData endpoint for file uploads
- Required: employee_id (file), photo (file)
- Saves documents to /uploads/documents/

GET /api/admin/pending-registrations
- Admin only
- Returns list of pending registrations

POST /api/admin/approve-registration
- Admin only
- Approve/reject with location assignment
- Body: { user_id, approved, country, state, zip_code, house_no, rejection_reason }
```

#### Customer Management
```
GET /api/admin/customers
- Query params: country, state, zip_code, skip, limit
- Returns filtered customer list

GET /api/admin/customers/{customer_id}
- Get specific customer details

GET /api/admin/search/customer?query=<text>
- Search by customer number, name, or meter ID
- Returns both customers and meters
```

#### Alert System
```
GET /api/admin/alerts
- Query params: severity, status, country, state, zip_code
- Returns filtered alerts

PUT /api/admin/alerts/{alert_id}/acknowledge
- Mark alert as acknowledged

PUT /api/admin/alerts/{alert_id}/resolve
- Mark alert as resolved
```

#### Location Hierarchy
```
GET /api/admin/locations/countries
- Get list of all countries in system

GET /api/admin/locations/states?country=<name>
- Get states for a country

GET /api/admin/locations/zipcodes?country=<name>&state=<name>
- Get zip codes for a state
```

#### Statistics
```
GET /api/admin/statistics/overview
- Returns:
  - total_users
  - pending_registrations
  - active_members
  - total_customers
  - total_meters
  - active_alerts
```

---

## 🔄 User Registration Flow

### For Electricity Authority Members:

1. **User submits registration**
   ```
   POST /api/auth/register-with-documents
   FormData:
   - email, name, password, phone
   - aadhaar_number (Government ID)
   - country, state, zip_code, house_no
   - employee_id (file upload)
   - photo (file upload)
   ```

2. **Status set to "pending"**
   - User cannot login yet
   - Admin receives notification

3. **Admin reviews registration**
   ```
   GET /api/admin/pending-registrations
   - View all pending requests
   - See uploaded documents
   - Verify Aadhaar number
   ```

4. **Admin approves with location**
   ```
   POST /api/admin/approve-registration
   {
     "user_id": 123,
     "approved": true,
     "country": "India",
     "state": "Maharashtra",
     "zip_code": "400001",
     "house_no": "optional"
   }
   ```

5. **User can now login**
   - Only sees data for assigned location
   - Location hierarchy filter applies

---

## 🔐 Location-Based Access Control

### How it Works:

1. **Admin assigns location** during approval
2. **Member can only access data** matching their location
3. **Hierarchy cascade**:
   - Country only → sees all states
   - Country + State → sees all zip codes in state
   - Country + State + Zip → sees only that zip
   - All 4 levels → sees specific house only

### Implementation (Next Phase - Frontend):
```javascript
// In data fetch functions
const filters = {
  country: user.country,
  state: user.state,
  zip_code: user.zip_code,
  house_no: user.house_no
}

// API automatically filters
GET /api/admin/customers?country=${filters.country}&state=${filters.state}
```

---

## 📋 Next Steps: Frontend Implementation

### Phase 2A: Enhanced Registration Page

**File: `frontend/src/pages/Register.jsx`**

Add:
- Location dropdowns (Country → State → Zip → House No)
- Phone input field
- Aadhaar number input
- Employee ID file upload
- Photo upload
- Show "Pending approval" message after registration

### Phase 2B: Admin Approval Page

**New File: `frontend/src/pages/admin/PendingRegistrations.jsx`**

Features:
- List all pending registrations
- View uploaded documents
- Location assignment form
- Approve/Reject buttons
- Rejection reason textarea

### Phase 2C: Location-Based Dashboard

**Update: All data fetching pages**

Add location filters from user profile:
- Upload page: Filter by location
- Analysis page: Filter by location
- Reports: Filter by location

### Phase 2D: Customer Management

**New File: `frontend/src/pages/Customers.jsx`**

Features:
- Customer list with location filters
- Search by customer number/meter ID
- Add new customer form
- View customer details
- Link to meter readings

### Phase 2E: Alert Management

**New File: `frontend/src/pages/Alerts.jsx`**

Features:
- Alert list with filters
- Severity badges (color-coded)
- Acknowledge/Resolve buttons
- Location-based filtering
- Real-time notifications

---

## 🛠️ Database Migration Complete

**Status**: ✅ Successfully migrated

**Changes Applied**:
- Added 12 new columns to users table
- Created 4 new tables (customers, meters, meter_readings, alerts)
- Updated analyst role to member
- All indexes created

**Migration Log**:
```
✅ Added phone column
✅ Added country column
✅ Added state column
✅ Added zip_code column
✅ Added house_no column
✅ Added aadhaar_number column
✅ Added employee_id_path column
✅ Added photo_path column
✅ Added registration_status column
✅ Added approved_by column
✅ Added approved_at column
✅ Added rejection_reason column
✅ Updated analyst role to member
✅ Created customers table
✅ Created meters table
✅ Created meter_readings table
✅ Created alerts table
```

---

## 🎯 Feature Status

### ✅ Completed (Backend)
- [x] Enhanced user model with location fields
- [x] Document verification fields
- [x] Registration approval workflow
- [x] Customer & Meter models
- [x] Alert system
- [x] Location-based API endpoints
- [x] Registration with documents upload
- [x] Admin approval endpoints
- [x] Customer search functionality
- [x] Alert management endpoints
- [x] Statistics dashboard
- [x] Database migration

### 🔄 In Progress (Frontend - Next)
- [ ] Enhanced registration form
- [ ] Admin approval interface
- [ ] Location-based data filtering
- [ ] Customer management UI
- [ ] Alert dashboard
- [ ] Document viewer
- [ ] Real-time notifications

### 📋 Planned (Future)
- [ ] Email/SMS notifications
- [ ] Automatic data extraction from CSV
- [ ] Incident tracking system
- [ ] Field team mobile app
- [ ] Audit log viewer
- [ ] Advanced search filters
- [ ] Bulk operations
- [ ] Export/import customers

---

## 📊 Testing the New Features

### 1. Test Registration with Documents
```bash
curl -X POST http://localhost:8000/api/auth/register-with-documents \
  -F "email=member@test.com" \
  -F "name=John Doe" \
  -F "password=password123" \
  -F "phone=1234567890" \
  -F "aadhaar_number=123456789012" \
  -F "country=India" \
  -F "state=Maharashtra" \
  -F "zip_code=400001" \
  -F "employee_id=@/path/to/id.jpg" \
  -F "photo=@/path/to/photo.jpg"
```

### 2. Get Pending Registrations
```bash
curl -X GET http://localhost:8000/api/admin/pending-registrations \
  -H "Authorization: Bearer <admin_token>"
```

### 3. Approve Registration
```bash
curl -X POST http://localhost:8000/api/admin/approve-registration \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "approved": true,
    "country": "India",
    "state": "Maharashtra",
    "zip_code": "400001"
  }'
```

### 4. Search Customer
```bash
curl -X GET "http://localhost:8000/api/admin/search/customer?query=METER123" \
  -H "Authorization: Bearer <admin_token>"
```

---

## 🔧 Configuration

### Environment Variables
```env
# Already set in config.py
UPLOAD_DIR=./uploads
REPORTS_DIR=./reports

# Document storage
DOCUMENT_DIR=./uploads/documents  # Auto-created
```

### File Upload Limits
- Employee ID: Any image format (JPG, PNG, PDF)
- Photo: Image formats only (JPG, PNG)
- Max size: Handled by FastAPI defaults

---

## 📚 API Documentation

Access Swagger UI at: http://localhost:8000/docs

All new endpoints are documented with:
- Request schemas
- Response models
- Example values
- Error codes

---

## 🎉 What's Next?

Now that backend is complete, we need to build the frontend interfaces:

1. **Immediate Priority**: Enhanced registration form
2. **High Priority**: Admin approval page
3. **Medium Priority**: Location-based filtering
4. **Future**: Customer management, Alerts, Notifications

Would you like me to start implementing the frontend components?
