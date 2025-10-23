"""
Authentication API Endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    generate_otp_secret,
    verify_otp,
    get_otp_uri,
    get_current_user
)
from app.models.user import User, AuditLog
from app.schemas.schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    Token,
    MFASetup,
    MFASetupResponse
)

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user (members require admin approval)"""
    
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Determine registration status based on role
    registration_status = "pending" if user_data.role == "member" else "approved"
    is_active = True if user_data.role == "admin" else False  # Members inactive until approved
    is_verified = True if user_data.role == "admin" else False
    
    # Create new user
    new_user = User(
        email=user_data.email,
        name=user_data.name,
        address=user_data.address,
        phone=user_data.phone,
        hashed_password=get_password_hash(user_data.password),
        role=user_data.role,
        country=user_data.country,
        state=user_data.state,
        zip_code=user_data.zip_code,
        house_no=user_data.house_no,
        aadhaar_number=user_data.aadhaar_number,
        registration_status=registration_status,
        is_active=is_active,
        is_verified=is_verified
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Log action
    log = AuditLog(
        user_id=new_user.id,
        action="register",
        resource_type="user",
        resource_id=new_user.id
    )
    db.add(log)
    db.commit()
    
    return new_user


@router.post("/register-with-documents", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_with_documents(
    email: str = Form(...),
    name: str = Form(...),
    password: str = Form(...),
    phone: str = Form(...),
    aadhaar_number: str = Form(...),
    country: str = Form(...),
    state: str = Form(...),
    zip_code: str = Form(...),
    house_no: str = Form(None),
    employee_id: UploadFile = File(...),
    photo: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Register with document uploads (for Electricity Authority Members)"""
    from pathlib import Path
    from app.core.config import settings
    
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create documents directory
    docs_dir = Path(settings.UPLOAD_DIR) / "documents"
    docs_dir.mkdir(parents=True, exist_ok=True)
    
    # Save employee ID document
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    employee_id_filename = f"emp_{timestamp}_{employee_id.filename}"
    employee_id_path = docs_dir / employee_id_filename
    
    with open(employee_id_path, "wb") as f:
        content = await employee_id.read()
        f.write(content)
    
    # Save photo
    photo_filename = f"photo_{timestamp}_{photo.filename}"
    photo_path = docs_dir / photo_filename
    
    with open(photo_path, "wb") as f:
        content = await photo.read()
        f.write(content)
    
    # Store relative paths for URL access
    employee_id_url = f"/uploads/documents/{employee_id_filename}"
    photo_url = f"/uploads/documents/{photo_filename}"
    
    # Create new user (pending approval)
    new_user = User(
        email=email,
        name=name,
        phone=phone,
        hashed_password=get_password_hash(password),
        role="member",
        country=country,
        state=state,
        zip_code=zip_code,
        house_no=house_no,
        aadhaar_number=aadhaar_number,
        employee_id_path=employee_id_url,
        photo_path=photo_url,
        registration_status="pending",
        is_active=False,
        is_verified=False
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Log action
    log = AuditLog(
        user_id=new_user.id,
        action="register_with_documents",
        resource_type="user",
        resource_id=new_user.id
    )
    db.add(log)
    db.commit()
    
    return new_user


@router.post("/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """Login with email and password, optionally with OTP"""
    
    # Find user
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if account is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )
    
    # Check MFA
    if user.mfa_enabled:
        if not user_data.otp:
            return Token(
                access_token="",
                user=UserResponse.from_orm(user),
                mfa_required=True
            )
        
        if not verify_otp(user.mfa_secret, user_data.otp):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid OTP code"
            )
    
    # Update last login
    user.last_login = datetime.utcnow()
    db.commit()
    
    # Create access token
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role}
    )
    
    # Log login
    log = AuditLog(
        user_id=user.id,
        action="login",
        resource_type="user",
        resource_id=user.id
    )
    db.add(log)
    db.commit()
    
    return Token(
        access_token=access_token,
        user=UserResponse.from_orm(user),
        mfa_required=False
    )


@router.post("/mfa/setup", response_model=MFASetupResponse)
async def setup_mfa(
    mfa_data: MFASetup,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Setup or disable MFA"""
    
    if mfa_data.enable:
        # Generate new secret
        secret = generate_otp_secret()
        qr_uri = get_otp_uri(secret, current_user.email)
        
        # Save secret
        current_user.mfa_secret = secret
        current_user.mfa_enabled = True
        
        db.commit()
        
        return MFASetupResponse(secret=secret, qr_uri=qr_uri)
    else:
        # Verify OTP before disabling
        if not mfa_data.otp or not verify_otp(current_user.mfa_secret, mfa_data.otp):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid OTP. Cannot disable MFA."
            )
        
        current_user.mfa_enabled = False
        current_user.mfa_secret = None
        db.commit()
        
        return MFASetupResponse(secret="", qr_uri="")


# Import at the end to avoid circular dependency
from app.core.security import get_current_user
