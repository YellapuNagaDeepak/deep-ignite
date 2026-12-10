from datetime import datetime, timezone
from typing import Annotated, List, Literal, Optional

from pydantic import AfterValidator, StringConstraints
from sqlmodel import Field, Relationship, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _assume_utc(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def _check_password(value: str) -> str:
    if len(value.encode("utf-8")) > 72:  # bcrypt limit
        raise ValueError("Password must be at most 72 bytes")
    return value


# SQLModel only stores timezone-aware datetimes
UTCInput = Annotated[datetime, AfterValidator(_assume_utc)]
# SQLModel's own Field(regex=...) is not enforced, hence StringConstraints
Email = Annotated[
    str, StringConstraints(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
]
Username = Annotated[
    str, StringConstraints(min_length=3, max_length=30, pattern=r"^[A-Za-z0-9_.-]+$")
]
Password = Annotated[
    str, StringConstraints(min_length=6), AfterValidator(_check_password)
]

# ----------------- User Models -----------------

class UserBase(SQLModel):
    username: str = Field(unique=True, index=True)
    email: str = Field(unique=True, index=True)
    weight_kg: Optional[float] = Field(default=None)
    height_cm: Optional[float] = Field(default=None)
    fitness_goals: Optional[str] = Field(default=None)
    dietary_preferences: Optional[str] = Field(default=None)

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str = Field()
    created_at: datetime = Field(default_factory=utcnow)

    workouts: List["Workout"] = Relationship(back_populates="user")
    chat_messages: List["ChatMessage"] = Relationship(back_populates="user")

class UserCreate(UserBase):
    username: Username
    email: Email
    password: Password
    weight_kg: Optional[float] = Field(default=None, ge=20, le=400)
    height_cm: Optional[float] = Field(default=None, ge=90, le=260)

class UserRead(UserBase):
    id: int
    created_at: datetime

class UserUpdate(SQLModel):
    email: Optional[Email] = None
    weight_kg: Optional[float] = Field(default=None, ge=20, le=400)
    height_cm: Optional[float] = Field(default=None, ge=90, le=260)
    fitness_goals: Optional[str] = None
    dietary_preferences: Optional[str] = None

class UserLogin(SQLModel):
    username: str
    password: str

class ForgotPasswordRequest(SQLModel):
    email: Email

class ResetPasswordRequest(SQLModel):
    token: str
    password: Password

# ----------------- Workout Models -----------------

class WorkoutBase(SQLModel):
    exercise_name: str = Field()
    reps: int = Field()
    weight_kg: float = Field()
    form_rating: int = Field(default=5, ge=1, le=5)
    timestamp: datetime = Field(default_factory=utcnow)

class Workout(WorkoutBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)

    user: Optional[User] = Relationship(back_populates="workouts")

class WorkoutCreate(WorkoutBase):
    exercise_name: str = Field(min_length=1, max_length=100)
    reps: int = Field(ge=1, le=1000)
    weight_kg: float = Field(gt=0, le=1000)
    timestamp: UTCInput = Field(default_factory=utcnow)

class WorkoutRead(WorkoutBase):
    id: int
    user_id: int

# ----------------- ChatMessage Models -----------------

class ChatMessageBase(SQLModel):
    role: str = Field()  # "user" or "assistant"
    content: str = Field()
    timestamp: datetime = Field(default_factory=utcnow)

class ChatMessage(ChatMessageBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)

    user: Optional[User] = Relationship(back_populates="chat_messages")

class ChatRequest(SQLModel):
    content: str = Field(min_length=1, max_length=4000)

class ChatMessageRead(ChatMessageBase):
    id: int
    user_id: int

# ----------------- Token Models -----------------

class Token(SQLModel):
    access_token: str
    token_type: str

class TokenData(SQLModel):
    username: Optional[str] = None
    user_id: Optional[int] = None

# ----------------- Diet Plan Models -----------------

class DietPlanRequest(SQLModel):
    age: int = Field(ge=13, le=100)
    gender: Literal["male", "female"]
    activity_level: Literal["sedentary", "light", "moderate", "active", "very_active"]
    goal: Literal["bulk", "cut", "maintain"]


class MealItem(SQLModel):
    name: str
    grams: int
    pieces: int | None = None  # only for food counted in pieces, such as eggs


class MealTotals(SQLModel):
    calories: int
    protein: int
    carbs: int
    fat: int


class DietPlanResponse(SQLModel):
    bmr: float
    tdee: float
    calories: float
    protein: float
    carbs: float
    fat: float
    water_liters: float
    meal_plan: dict[str, list[MealItem]]
    meal_totals: MealTotals
