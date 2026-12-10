from sqlmodel import SQLModel, create_engine, Session
from app.config import settings


# SQLite requires check_same_thread=False
connect_args = {}

if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {
        "check_same_thread": False
    }


# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,  # hosted databases drop idle connections
)


# Create all database tables
def init_db():
    SQLModel.metadata.create_all(engine)


# Dependency for FastAPI routes
def get_session():
    with Session(engine) as session:
        yield session
