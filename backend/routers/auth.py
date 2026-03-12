import secrets
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import hash_password, verify_password, create_access_token
from models.user import User
from models.portfolio import Portfolio
from schemas.auth import (RegisterRequest, LoginRequest, TokenResponse,
                          PasswordResetRequest, PasswordResetConfirm)
from services.email_service import send_password_reset_email

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", status_code=201)
async def register(body: RegisterRequest, db: Session = Depends(get_db)):
    print(f"DEBUG: Registering user {body.email}")
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(409, "Email already registered")
    
    user = User(
        first_name=body.first_name, 
        last_name=body.last_name,
        email=body.email, 
        password=hash_password(body.password),
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    db.add(Portfolio(user_id=user.id))
    db.commit()
    
    access_token = create_access_token({"sub": user.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "message": "Registration successful!"
    }




@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not verify_password(body.password, user.password):
        raise HTTPException(401, "Invalid email or password")
    return {"access_token": create_access_token({"sub": user.email}), "token_type": "bearer"}


@router.post("/forgot-password")
async def forgot_password(body: PasswordResetRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if user:
        token = secrets.token_urlsafe(32)
        user.reset_token = token
        user.reset_token_expiry = datetime.utcnow() + timedelta(hours=1)
        db.commit()
        await send_password_reset_email(user.email, user.first_name, token)
    return {"message": "If that email is registered, a reset link has been sent."}


@router.post("/reset-password")
def reset_password(body: PasswordResetConfirm, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.reset_token == body.token).first()
    if not user or not user.reset_token_expiry or user.reset_token_expiry < datetime.utcnow():
        raise HTTPException(400, "Invalid or expired reset token")
    user.password = hash_password(body.new_password)
    user.reset_token = None
    user.reset_token_expiry = None
    db.commit()
    return {"message": "Password reset successfully. You can now log in."}
