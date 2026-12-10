import hashlib
import hmac
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlmodel import Session

from app.config import settings
from app.database import get_session
from app.models import User, TokenData

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def _password_stamp(user: User) -> str:
    """Changes with the password, so older tokens stop working."""
    return hmac.new(
        settings.SECRET_KEY.encode(), user.hashed_password.encode(), hashlib.sha256
    ).hexdigest()[:32]

def _encode(claims: dict, minutes: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=minutes)
    return jwt.encode(
        {**claims, "exp": expire}, settings.SECRET_KEY, algorithm=settings.ALGORITHM
    )

def create_access_token(user: User) -> str:
    return _encode(
        {"sub": user.username, "id": user.id, "stamp": _password_stamp(user)},
        settings.ACCESS_TOKEN_EXPIRE_MINUTES,
    )

RESET_TOKEN_MINUTES = 30

def create_reset_token(user: User) -> str:
    # No "id" claim, so it can't be used as an access token
    return _encode(
        {"reset_id": user.id, "stamp": _password_stamp(user)}, RESET_TOKEN_MINUTES
    )

def get_user_for_reset(token: str, session: Session) -> User | None:
    """The token's user, or None if it is invalid, expired or already used."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None
    if payload.get("reset_id") is None:
        return None
    user = session.get(User, payload["reset_id"])
    if user is None or not hmac.compare_digest(payload.get("stamp", ""), _password_stamp(user)):
        return None
    return user

def get_current_user(
    token: str = Depends(oauth2_scheme), 
    session: Session = Depends(get_session)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        user_id: int = payload.get("id")
        if username is None or user_id is None:
            raise credentials_exception
        token_data = TokenData(username=username, user_id=user_id)
    except JWTError:
        raise credentials_exception
        
    user = session.get(User, token_data.user_id)
    if user is None or not hmac.compare_digest(payload.get("stamp", ""), _password_stamp(user)):
        raise credentials_exception
    return user
