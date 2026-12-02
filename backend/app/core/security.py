import hashlib
import hmac
from datetime import datetime, timedelta
from typing import Optional, Union, Any
import jwt
from app.core.config import settings

# Salt for password hashing
SALT = b"sehat360_secure_salt_2026"

def hash_password(password: str) -> str:
    """Hashes a password using PBKDF2 with SHA256."""
    hashed = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        SALT,
        100000
    )
    return hashed.hex()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a plain password against the stored hash."""
    return hmac.compare_digest(hash_password(plain_password), hashed_password)

def create_access_token(subject: Union[str, Any], role: str = "patient", expires_delta: Optional[timedelta] = None) -> str:
    """Generates a JWT Access Token containing subject (user ID or email/username) and role."""
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "role": role,
        "iat": datetime.utcnow()
    }
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[dict]:
    """Decodes and validates a JWT token."""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None
