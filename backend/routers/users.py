from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user, verify_password, hash_password
from models.user import User
from schemas.user import UserResponse, UpdateProfileRequest
from schemas.auth import ChangePasswordRequest
from pydantic import BaseModel, Field

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/me", response_model=UserResponse)
def update_profile(body: UpdateProfileRequest, db: Session = Depends(get_db),
                   current_user: User = Depends(get_current_user)):
    if body.first_name:
        current_user.first_name = body.first_name.strip()
    if body.last_name:
        current_user.last_name = body.last_name.strip()
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/me/change-password")
def change_password(body: ChangePasswordRequest, db: Session = Depends(get_db),
                    current_user: User = Depends(get_current_user)):
    if not verify_password(body.current_password, current_user.password):
        raise HTTPException(400, "Current password is incorrect")
    current_user.password = hash_password(body.new_password)
    db.commit()
    return {"message": "Password changed successfully"}


class AddCashRequest(BaseModel):
    amount: float = Field(..., gt=0, le=10000, description="Amount to add (max $10,000 per deposit)")


@router.post("/me/add-cash", response_model=UserResponse)
def add_cash(body: AddCashRequest, db: Session = Depends(get_db),
             current_user: User = Depends(get_current_user)):
    current_user.cash_balance = round(current_user.cash_balance + body.amount, 2)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.delete("/me")
def delete_account(db: Session = Depends(get_db),
                   current_user: User = Depends(get_current_user)):
    db.delete(current_user)
    db.commit()
    return {"message": "Account deleted"}
