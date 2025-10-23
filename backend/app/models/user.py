"""
Database Models
"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base


class User(Base):
    """User model for authentication and authorization"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    address = Column(String, nullable=True)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="member")  # admin or member
    phone = Column(String, nullable=True)
    
    # Location-based access control
    country = Column(String, nullable=True, index=True)
    state = Column(String, nullable=True, index=True)
    zip_code = Column(String, nullable=True, index=True)
    house_no = Column(String, nullable=True)
    
    # Document verification (for Electricity Authority Members)
    aadhaar_number = Column(String, nullable=True)  # Government ID
    employee_id_path = Column(String, nullable=True)  # Employee card image
    photo_path = Column(String, nullable=True)  # User photo
    
    # Unique Member ID (auto-generated for approved members)
    member_id = Column(String, unique=True, nullable=True, index=True)  # e.g., FM-2025-0001
    
    # Registration approval workflow
    registration_status = Column(String, default="pending")  # pending, approved, rejected
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)  # Admin who approved
    approved_at = Column(DateTime, nullable=True)
    rejection_reason = Column(Text, nullable=True)
    
    # MFA
    mfa_enabled = Column(Boolean, default=False)
    mfa_secret = Column(String, nullable=True)
    
    # Account status
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)
    
    # Relationships
    uploads = relationship("DataUpload", back_populates="user", cascade="all, delete-orphan")
    analyses = relationship("Analysis", back_populates="user", cascade="all, delete-orphan")
    approved_users = relationship("User", remote_side=[id])  # Users approved by this admin


class DataUpload(Base):
    """Data upload records"""
    __tablename__ = "data_uploads"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Customer Link
    customer_number = Column(String, nullable=True, index=True)  # Link to customer
    
    # Meter Information
    system_id = Column(String, index=True, nullable=False)  # Electric Meter ID
    meter_name = Column(String, nullable=True)
    meter_address = Column(String, nullable=True)
    zip_code = Column(String, nullable=True, index=True)  # ZIP/Postal code for location
    category = Column(String, default="household")  # household, commercial, industrial, mills, etc.
    
    # File Information
    filename = Column(String, nullable=False)
    filepath = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    
    # Data Statistics
    total_records = Column(Integer, nullable=False)
    date_range_start = Column(DateTime, nullable=True)
    date_range_end = Column(DateTime, nullable=True)
    
    # Status
    status = Column(String, default="uploaded")  # uploaded, processing, completed, failed
    
    # Timestamps
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="uploads")
    analyses = relationship("Analysis", back_populates="upload", cascade="all, delete-orphan")


class Analysis(Base):
    """Analysis results from anomaly detection"""
    __tablename__ = "analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    upload_id = Column(Integer, ForeignKey("data_uploads.id"), nullable=False)
    
    # System Information
    system_id = Column(String, index=True, nullable=False)
    
    # Analysis Configuration
    model_type = Column(String, default="ensemble")  # isolation_forest, lstm, ensemble
    isolation_forest_weight = Column(Float, default=0.4)
    lstm_weight = Column(Float, default=0.6)
    
    # Results Summary
    total_records_analyzed = Column(Integer, nullable=False)
    anomalies_detected = Column(Integer, nullable=False)
    anomaly_percentage = Column(Float, nullable=False)
    
    # Consumption Statistics
    hourly_avg = Column(Float, nullable=True)
    daily_avg = Column(Float, nullable=True)
    weekly_avg = Column(Float, nullable=True)
    monthly_avg = Column(Float, nullable=True)
    
    # Previous Analysis Comparison
    prev_analysis_id = Column(Integer, nullable=True)
    consumption_change_pct = Column(Float, nullable=True)
    anomaly_change_pct = Column(Float, nullable=True)
    
    # Anomaly Types Count
    spike_count = Column(Integer, default=0)
    drop_count = Column(Integer, default=0)
    theft_count = Column(Integer, default=0)
    
    # Severity Scores
    avg_anomaly_score = Column(Float, nullable=True)
    max_anomaly_score = Column(Float, nullable=True)
    min_anomaly_score = Column(Float, nullable=True)
    
    # Results File
    results_filepath = Column(String, nullable=True)
    
    # Status
    status = Column(String, default="processing")  # processing, completed, failed
    
    # Timestamps
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="analyses")
    upload = relationship("DataUpload", back_populates="analyses")
    reports = relationship("Report", back_populates="analysis", cascade="all, delete-orphan")


class Report(Base):
    """Generated reports"""
    __tablename__ = "reports"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analyses.id"), nullable=False)
    
    # Report Information
    report_type = Column(String, nullable=False)  # pdf, csv, json
    filename = Column(String, nullable=False)
    filepath = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    
    # Summary (for quick access)
    summary = Column(JSON, nullable=True)
    
    # Timestamps
    generated_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    analysis = relationship("Analysis", back_populates="reports")


class Customer(Base):
    """Customer/Meter owner information"""
    __tablename__ = "customers"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Customer Information
    customer_number = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    email = Column(String, nullable=True)
    
    # Location
    country = Column(String, nullable=False, index=True)
    state = Column(String, nullable=False, index=True)
    zip_code = Column(String, nullable=False, index=True)
    house_no = Column(String, nullable=True)
    full_address = Column(Text, nullable=True)
    
    # Category
    category = Column(String, default="household")  # household, commercial, industrial, mills
    
    # Status
    is_active = Column(Boolean, default=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    meters = relationship("Meter", back_populates="customer", cascade="all, delete-orphan")


class Meter(Base):
    """Smart meter information"""
    __tablename__ = "meters"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    
    # Meter Information
    meter_id = Column(String, unique=True, index=True, nullable=False)
    meter_type = Column(String, nullable=True)  # single-phase, three-phase
    installation_date = Column(DateTime, nullable=True)
    
    # Status
    is_active = Column(Boolean, default=True)
    last_reading_date = Column(DateTime, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    customer = relationship("Customer", back_populates="meters")
    readings = relationship("MeterReading", back_populates="meter", cascade="all, delete-orphan")


class MeterReading(Base):
    """Individual meter readings with anomaly detection"""
    __tablename__ = "meter_readings"
    
    id = Column(Integer, primary_key=True, index=True)
    meter_id = Column(Integer, ForeignKey("meters.id"), nullable=False)
    
    # Reading data
    timestamp = Column(DateTime, nullable=False, index=True)
    consumption = Column(Float, nullable=False)
    
    # Anomaly detection results
    is_anomaly = Column(Boolean, default=False)
    anomaly_score = Column(Float, nullable=True)
    anomaly_type = Column(String, nullable=True)  # spike, drop, theft
    severity = Column(String, nullable=True)  # low, medium, high, critical
    
    # Review status
    review_status = Column(String, default="new")  # new, under_review, resolved, false_positive
    reviewed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    review_notes = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    meter = relationship("Meter", back_populates="readings")


class Alert(Base):
    """Alert system for anomalies and notifications"""
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Alert information
    alert_type = Column(String, nullable=False)  # anomaly, system, maintenance
    severity = Column(String, nullable=False)  # low, medium, high, critical
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    
    # Related entities
    meter_id = Column(String, nullable=True, index=True)
    customer_number = Column(String, nullable=True, index=True)
    
    # Location (for targeted alerts)
    country = Column(String, nullable=True, index=True)
    state = Column(String, nullable=True, index=True)
    zip_code = Column(String, nullable=True, index=True)
    
    # Status
    status = Column(String, default="new")  # new, sent, acknowledged, resolved
    sent_to = Column(JSON, nullable=True)  # List of user IDs who received this
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    acknowledged_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)


class AuditLog(Base):
    """Audit log for tracking user actions"""
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Action details
    action = Column(String, nullable=False)  # login, upload, analyze, download, etc.
    resource_type = Column(String, nullable=True)  # upload, analysis, report
    resource_id = Column(Integer, nullable=True)
    
    # Request information
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    
    # Additional data
    details = Column(JSON, nullable=True)
    
    # Timestamp
    timestamp = Column(DateTime, default=datetime.utcnow)


class AnomalyTicket(Base):
    """Ticket system for anomaly reporting and resolution"""
    __tablename__ = "anomaly_tickets"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Customer/Meter information
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    meter_id = Column(Integer, ForeignKey("meters.id"), nullable=True)
    customer_number = Column(String, nullable=False, index=True)
    
    # Ticket details
    title = Column(String, nullable=False)
    issue_description = Column(Text, nullable=False)
    severity = Column(String, nullable=False)  # low, medium, high, critical
    anomaly_type = Column(String, nullable=True)  # spike, drop, theft, irregular
    
    # Location (for filtering)
    country = Column(String, nullable=False, index=True)
    state = Column(String, nullable=False, index=True)
    zip_code = Column(String, nullable=True, index=True)
    
    # Anomaly data reference
    reading_id = Column(Integer, ForeignKey("meter_readings.id"), nullable=True)
    anomaly_timestamp = Column(DateTime, nullable=True)
    consumption_value = Column(Float, nullable=True)
    anomaly_score = Column(Float, nullable=True)
    
    # Reporter information
    reported_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    reported_by_name = Column(String, nullable=False)
    reported_by_email = Column(String, nullable=False)
    
    # Status tracking
    status = Column(String, default="open")  # open, in_progress, resolved, closed, false_positive
    priority = Column(String, default="normal")  # low, normal, high, urgent
    
    # Assignment
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)
    assigned_at = Column(DateTime, nullable=True)
    
    # Resolution
    resolution_notes = Column(Text, nullable=True)
    action_taken = Column(Text, nullable=True)
    resolved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    customer = relationship("Customer", foreign_keys=[customer_id])
    meter = relationship("Meter", foreign_keys=[meter_id])


class ActivityLog(Base):
    """Log all member activities for admin monitoring"""
    __tablename__ = "activity_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # User information
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    user_name = Column(String, nullable=False)
    user_email = Column(String, nullable=False)
    user_state = Column(String, nullable=True, index=True)
    
    # Action details
    action_type = Column(String, nullable=False, index=True)  # create, update, delete, view, export
    resource_type = Column(String, nullable=False)  # customer, meter, reading, ticket, alert
    resource_id = Column(Integer, nullable=True)
    
    # Customer/Location context
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    customer_number = Column(String, nullable=True, index=True)
    country = Column(String, nullable=True, index=True)
    state = Column(String, nullable=True, index=True)
    zip_code = Column(String, nullable=True, index=True)
    
    # Change tracking
    field_changed = Column(String, nullable=True)
    old_value = Column(Text, nullable=True)
    new_value = Column(Text, nullable=True)
    
    # Additional context
    description = Column(Text, nullable=True)
    extra_data = Column(JSON, nullable=True)
    
    # Request information
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    
    # Timestamp
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relationships
    customer = relationship("Customer", foreign_keys=[customer_id])
