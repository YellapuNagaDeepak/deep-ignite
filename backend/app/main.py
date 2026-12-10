from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routers import auth, workouts, scores, dietician, leaderboard
from app.static_site import FRONTEND_DIR, StaticSite


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Deep Ignite - AI Powered Fitness Platform",
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Routers
app.include_router(auth.router, prefix="/api")
app.include_router(workouts.router, prefix="/api")
app.include_router(scores.router, prefix="/api")
app.include_router(dietician.router, prefix="/api")
app.include_router(leaderboard.router, prefix="/api")


@app.get("/api/health")
def health():
    return {
        "status": "online",
        "message": "Welcome to Deep Ignite API"
    }


# Present after `npm run build`. In development, `npm run dev` serves the site.
if FRONTEND_DIR.is_dir():
    app.mount("/", StaticSite(directory=FRONTEND_DIR, html=True), name="site")
