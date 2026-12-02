from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
import uuid

from app.db.mongodb import get_db
from app.core.security import hash_password, verify_password, create_access_token, decode_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])
security_scheme = HTTPBearer(auto_error=False)

class UserRegister(BaseModel):
    username: str
    email: str
    password: str
    full_name: str
    role: str = "patient" # "patient", "doctor", "admin"
    phone: Optional[str] = None

class UserLogin(BaseModel):
    identifier: str # Username OR Email
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

async def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme)):
    if not credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authorization token missing")
    token = credentials.credentials
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired authentication token")
    
    db = get_db()
    user = await db["users"].find_one({"_id": payload["sub"]})
    if not user:
        # Fallback if ID is username/email
        user = await db["users"].find_one({"username": payload["sub"]}) or await db["users"].find_one({"email": payload["sub"]})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

@router.post("/register", response_model=TokenResponse)
async def register(user_in: UserRegister):
    db = get_db()
    # Check existing username or email
    existing = await db["users"].find_one({"$or": [{"username": user_in.username}, {"email": user_in.email}]})
    if existing:
        raise HTTPException(status_code=400, detail="User with this username or email already exists")

    user_id = str(uuid.uuid4())
    hashed_pwd = hash_password(user_in.password)

    new_user = {
        "_id": user_id,
        "username": user_in.username,
        "email": user_in.email,
        "password_hash": hashed_pwd,
        "full_name": user_in.full_name,
        "role": user_in.role.lower(),
        "phone": user_in.phone or "",
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db["users"].insert_one(new_user)
    
    access_token = create_access_token(subject=user_id, role=new_user["role"])
    
    user_dict = {
        "id": user_id,
        "username": new_user["username"],
        "email": new_user["email"],
        "full_name": new_user["full_name"],
        "role": new_user["role"],
        "phone": new_user["phone"]
    }
    
    return {"access_token": access_token, "token_type": "bearer", "user": user_dict}

@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    db = get_db()
    identifier = credentials.identifier.strip()
    
    # Search by email or username
    user = await db["users"].find_one({"email": identifier})
    if not user:
        user = await db["users"].find_one({"username": identifier})
        
    # Seed default demo users if db is empty or user not found during initial demo login
    if not user:
        if identifier in ["admin@sehat360.in", "admin", "dr.sharma@sehat360.in", "doctor", "patient@gmail.com", "patient"]:
            role = "admin" if "admin" in identifier else ("doctor" if "dr" in identifier or "doctor" in identifier else "patient")
            full_name = "Dr. Rajesh Sharma" if role == "doctor" else ("Hospital Admin" if role == "admin" else "Ananya Verma")
            user_id = str(uuid.uuid4())
            user = {
                "_id": user_id,
                "username": identifier.split("@")[0],
                "email": identifier if "@" in identifier else f"{identifier}@sehat360.in",
                "password_hash": hash_password(credentials.password),
                "full_name": full_name,
                "role": role,
                "created_at": datetime.utcnow().isoformat()
            }
            await db["users"].insert_one(user)
        else:
            raise HTTPException(status_code=401, detail="Invalid username/email or password")

    if not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid username/email or password")

    access_token = create_access_token(subject=user["_id"], role=user["role"])
    
    user_dict = {
        "id": user["_id"],
        "username": user["username"],
        "email": user["email"],
        "full_name": user["full_name"],
        "role": user["role"],
        "phone": user.get("phone", "")
    }

    return {"access_token": access_token, "token_type": "bearer", "user": user_dict}

@router.get("/me")
async def read_current_user(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["_id"],
        "username": current_user["username"],
        "email": current_user["email"],
        "full_name": current_user["full_name"],
        "role": current_user["role"],
        "phone": current_user.get("phone", "")
    }
