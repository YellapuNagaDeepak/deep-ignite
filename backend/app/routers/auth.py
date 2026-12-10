import time

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, func, select

from app.database import get_session
from app.config import settings
from app.models import (
    ForgotPasswordRequest,
    ResetPasswordRequest,
    Token,
    User,
    UserCreate,
    UserRead,
    UserUpdate,
)
from app.security import (
    RESET_TOKEN_MINUTES,
    create_access_token,
    create_reset_token,
    get_current_user,
    get_password_hash,
    get_user_for_reset,
    verify_password,
)
from app.services import email_client

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
def signup(user_data: UserCreate, session: Session = Depends(get_session)):
    # Check if username exists
    existing_username = session.exec(select(User).where(User.username == user_data.username)).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
        
    # Check if email exists
    existing_email = session.exec(select(User).where(User.email == user_data.email)).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
        
    # Create new user
    hashed_pwd = get_password_hash(user_data.password)
    db_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hashed_pwd,
        weight_kg=user_data.weight_kg,
        height_cm=user_data.height_cm,
        fitness_goals=user_data.fitness_goals,
        dietary_preferences=user_data.dietary_preferences,
    )
    
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    
    # Generate access token
    access_token = create_access_token(db_user)
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(), 
    session: Session = Depends(get_session)
):
    user = session.exec(select(User).where(User.username == form_data.username)).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(user)
    return {"access_token": access_token, "token_type": "bearer"}

# When each user was last emailed, so nobody's inbox can be flooded
RESET_COOLDOWN_SECONDS = 120
_last_reset_email: dict[int, float] = {}

@router.post("/forgot-password")
def forgot_password(
    payload: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    session: Session = Depends(get_session)
):
    if not email_client.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Password reset emails aren't set up on this site yet."
        )

    users = session.exec(
        select(User).where(func.lower(User.email) == payload.email.lower())
    ).all()
    for user in users:
        now = time.monotonic()
        last = _last_reset_email.get(user.id)
        if last is not None and now - last < RESET_COOLDOWN_SECONDS:
            continue
        _last_reset_email[user.id] = now
        # After "#", so the token never reaches server logs
        link = f"{settings.site_url}/reset-password#token={create_reset_token(user)}"
        background_tasks.add_task(
            email_client.send_password_reset, user.email, user.username, link, RESET_TOKEN_MINUTES
        )

    # The same answer either way, so this can't reveal who has an account
    return {"message": "If that email has an account, a reset link is on its way."}

@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, session: Session = Depends(get_session)):
    user = get_user_for_reset(payload.token, session)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This reset link is invalid or has expired. Please request a new one."
        )
    user.hashed_password = get_password_hash(payload.password)
    session.add(user)
    session.commit()
    return {"message": "Password updated. You can log in now."}

@router.get("/me", response_model=UserRead)
def read_current_user(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/profile", response_model=UserRead)
def update_profile(
    profile_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    changes = profile_data.model_dump(exclude_unset=True)

    # Email is required, so a null leaves it unchanged
    if changes.get("email") is None:
        changes.pop("email", None)
    elif session.exec(
        select(User).where(User.email == changes["email"], User.id != current_user.id)
    ).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    for key, value in changes.items():
        setattr(current_user, key, value)
        
    session.add(current_user)
    session.commit()
    session.refresh(current_user)
    return current_user
