"""
Pydantic Schemas for Request/Response Validation
"""

from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import datetime


# ============= User Schemas =============

class UserBase(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=100)
    address: Optional[str] = None
    phone: Optional[str] = None
    
    # Location
    country: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    house_no: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    role: Optional[str] = "member"
    
    # Document verification fields (for member registration)
    aadhaar_number: Optional[str] = None
    
    @validator('role')
    def validate_role(cls, v):
        if v not in ['admin', 'member']:
            raise ValueError('Role must be either admin or member')
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str
    otp: Optional[str] = None


class UserResponse(UserBase):
    id: int
    role: str
    mfa_enabled: bool
    is_active: bool
    is_verified: bool
    registration_status: str
    member_id: Optional[str]
    aadhaar_number: Optional[str]
    employee_id_path: Optional[str]
    photo_path: Optional[str]
    approved_at: Optional[datetime]
    created_at: datetime
    last_login: Optional[datetime]
    
    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    
    
class PasswordChange(BaseModel):
    old_password: str
    new_password: str = Field(..., min_length=8)


class MFASetup(BaseModel):
    enable: bool
    otp: Optional[str] = None


class MFASetupResponse(BaseModel):
    secret: str
    qr_uri: str
    

# ============= Auth Schemas =============

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
    mfa_required: bool = False


class TokenData(BaseModel):
    user_id: Optional[int] = None


# ============= Upload Schemas =============

class DataUploadCreate(BaseModel):
    system_id: str = Field(..., min_length=3, max_length=100)
    meter_name: Optional[str] = None
    meter_address: Optional[str] = None
    category: Optional[str] = "household"


class DataUploadResponse(BaseModel):
    id: int
    user_id: int
    system_id: str
    meter_name: Optional[str]
    meter_address: Optional[str]
    category: Optional[str]
    filename: str
    file_size: int
    total_records: int
    date_range_start: Optional[datetime]
    date_range_end: Optional[datetime]
    status: str
    uploaded_at: datetime
    
    class Config:
        from_attributes = True


# ============= Analysis Schemas =============

class AnalysisCreate(BaseModel):
    model_config = {"protected_namespaces": ()}
    
    upload_id: int
    model_type: Optional[str] = "ensemble"
    isolation_forest_weight: Optional[float] = Field(default=0.4, ge=0.0, le=1.0)
    lstm_weight: Optional[float] = Field(default=0.6, ge=0.0, le=1.0)
    
    @validator('model_type')
    def validate_model_type(cls, v):
        if v not in ['isolation_forest', 'lstm', 'ensemble']:
            raise ValueError('Invalid model type')
        return v


class AnalysisResponse(BaseModel):
    model_config = {"protected_namespaces": (), "from_attributes": True}
    
    id: int
    user_id: int
    upload_id: int
    model_type: str
    total_records_analyzed: int
    anomalies_detected: int
    anomaly_percentage: float
    
    # Consumption Statistics
    hourly_avg: Optional[float]
    daily_avg: Optional[float]
    weekly_avg: Optional[float]
    monthly_avg: Optional[float]
    
    # Comparison with Previous Analysis
    prev_analysis_id: Optional[int]
    consumption_change_pct: Optional[float]
    anomaly_change_pct: Optional[float]
    
    spike_count: int
    drop_count: int
    theft_count: int
    avg_anomaly_score: Optional[float]
    max_anomaly_score: Optional[float]
    min_anomaly_score: Optional[float]
    status: str
    started_at: datetime
    completed_at: Optional[datetime]


class AnomalyRecord(BaseModel):
    timestamp: datetime
    consumption: float
    anomaly_score: float
    is_anomaly: bool
    anomaly_type: Optional[str] = None
    severity: str


class AnalysisDetailResponse(AnalysisResponse):
    anomalies: List[AnomalyRecord] = []
    statistics: dict


# ============= Report Schemas =============

class ReportCreate(BaseModel):
    analysis_id: int
    report_type: str = Field(..., pattern="^(pdf|csv|json)$")


class ReportResponse(BaseModel):
    id: int
    analysis_id: int
    report_type: str
    filename: str
    filepath: str
    file_size: int
    generated_at: datetime
    summary: Optional[dict]
    
    class Config:
        from_attributes = True


# ============= Admin Schemas =============

class SystemSearchQuery(BaseModel):
    system_id: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class SystemSearchResponse(BaseModel):
    system_id: str
    uploads: List[DataUploadResponse]
    analyses: List[AnalysisResponse]
    customers: List['CustomerResponse'] = []
    total_uploads: int
    total_analyses: int
    total_anomalies: int


# ============= Statistics Schemas =============


# ============= Customer & Meter Schemas =============

class CustomerBase(BaseModel):
    customer_number: str
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    country: str
    state: str
    zip_code: str
    house_no: Optional[str] = None
    full_address: Optional[str] = None
    category: str = "household"


class CustomerCreate(CustomerBase):
    pass


class CustomerResponse(CustomerBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class MeterBase(BaseModel):
    meter_id: str
    meter_type: Optional[str] = None
    installation_date: Optional[datetime] = None


class MeterCreate(MeterBase):
    customer_id: int


class MeterResponse(MeterBase):
    id: int
    customer_id: int
    is_active: bool
    last_reading_date: Optional[datetime]
    created_at: datetime
    
    class Config:
        from_attributes = True


class MeterReadingBase(BaseModel):
    timestamp: datetime
    consumption: float


class MeterReadingCreate(MeterReadingBase):
    meter_id: int


class MeterReadingResponse(MeterReadingBase):
    id: int
    meter_id: int
    is_anomaly: bool
    anomaly_score: Optional[float]
    anomaly_type: Optional[str]
    severity: Optional[str]
    review_status: str
    
    class Config:
        from_attributes = True


# ============= Alert Schemas =============

class AlertBase(BaseModel):
    alert_type: str
    severity: str
    title: str
    message: str
    meter_id: Optional[str] = None
    customer_number: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None


class AlertCreate(AlertBase):
    pass


class AlertResponse(AlertBase):
    id: int
    status: str
    created_at: datetime
    acknowledged_at: Optional[datetime]
    resolved_at: Optional[datetime]
    
    class Config:
        from_attributes = True


# ============= Registration Approval Schemas =============

class RegistrationApproval(BaseModel):
    user_id: int
    approved: bool
    rejection_reason: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    house_no: Optional[str] = None


class PendingUserResponse(UserResponse):
    """Extended user response for pending registrations"""
    pass


class DashboardStats(BaseModel):
    total_uploads: int
    total_analyses: int
    total_anomalies: int
    total_reports: int
    recent_analyses: List[AnalysisResponse]
    anomaly_trends: dict


class HealthCheck(BaseModel):
    status: str
    timestamp: datetime
    ml_models_loaded: bool
    database_connected: bool


# ============= Anomaly Ticket Schemas =============

class AnomalyTicketCreate(BaseModel):
    customer_id: int
    customer_number: str
    meter_id: Optional[int] = None
    title: str = Field(..., min_length=3, max_length=200)
    issue_description: str = Field(..., min_length=10)
    severity: str = Field(..., pattern="^(low|medium|high|critical)$")
    anomaly_type: Optional[str] = None
    country: str
    state: str
    zip_code: Optional[str] = None
    reading_id: Optional[int] = None
    anomaly_timestamp: Optional[datetime] = None
    consumption_value: Optional[float] = None
    anomaly_score: Optional[float] = None
    priority: Optional[str] = "normal"


class AnomalyTicketUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    assigned_to: Optional[int] = None
    resolution_notes: Optional[str] = None
    action_taken: Optional[str] = None


class AnomalyTicketResponse(BaseModel):
    id: int
    customer_id: int
    customer_number: str
    meter_id: Optional[int]
    title: str
    issue_description: str
    severity: str
    anomaly_type: Optional[str]
    country: str
    state: str
    zip_code: Optional[str]
    reading_id: Optional[int]
    anomaly_timestamp: Optional[datetime]
    consumption_value: Optional[float]
    anomaly_score: Optional[float]
    reported_by: int
    reported_by_name: str
    reported_by_email: str
    status: str
    priority: str
    assigned_to: Optional[int]
    assigned_at: Optional[datetime]
    resolution_notes: Optional[str]
    action_taken: Optional[str]
    resolved_by: Optional[int]
    resolved_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


# ============= Activity Log Schemas =============

class ActivityLogResponse(BaseModel):
    id: int
    user_id: int
    user_name: str
    user_email: str
    user_state: Optional[str]
    action_type: str
    resource_type: str
    resource_id: Optional[int]
    customer_id: Optional[int]
    customer_number: Optional[str]
    country: Optional[str]
    state: Optional[str]
    zip_code: Optional[str]
    field_changed: Optional[str]
    old_value: Optional[str]
    new_value: Optional[str]
    description: Optional[str]
    metadata: Optional[dict]
    timestamp: datetime
    
    class Config:
        from_attributes = True


# ============= Analytics Schemas =============

class TimeSeriesDataPoint(BaseModel):
    timestamp: datetime
    consumption: float
    is_anomaly: bool
    anomaly_score: Optional[float] = None
    anomaly_type: Optional[str] = None


class TimeSeriesData(BaseModel):
    meter_id: str
    customer_number: str
    data_points: List[TimeSeriesDataPoint]
    statistics: dict
    anomaly_summary: dict


class StateAnalytics(BaseModel):
    state: str
    country: str
    total_customers: int
    total_meters: int
    total_readings: int
    total_anomalies: int
    anomaly_percentage: float
    total_tickets: int
    open_tickets: int
    resolved_tickets: int
    avg_consumption: float
    total_consumption: float
    top_anomaly_types: dict
    severity_distribution: dict
    recent_activities: List[ActivityLogResponse]
    time_series_summary: dict


class CustomerAnalytics(BaseModel):
    customer_id: int
    customer_number: str
    customer_name: str
    country: str
    state: str
    zip_code: str
    category: str
    total_meters: int
    total_readings: int
    total_anomalies: int
    anomaly_percentage: float
    open_tickets: int
    resolved_tickets: int
    avg_consumption: float
    total_consumption: float
    recent_anomalies: List[MeterReadingResponse]
    recent_tickets: List[AnomalyTicketResponse]
    time_series_data: List[TimeSeriesDataPoint]


class CountryAnalytics(BaseModel):
    country: str
    total_states: int
    total_customers: int
    total_meters: int
    total_readings: int
    total_anomalies: int
    anomaly_percentage: float
    total_tickets: int
    open_tickets: int
    resolved_tickets: int
    total_consumption: float
    state_breakdown: List[StateAnalytics]
    anomaly_trends: dict
    severity_distribution: dict


# Update forward references
SystemSearchResponse.model_rebuild()
