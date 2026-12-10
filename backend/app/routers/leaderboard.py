from collections import defaultdict

from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.config import settings
from app.database import get_session
from app.models import User, Workout
from app.security import get_current_user
from app.services.scoring import RECENT_SETS, average_score

router = APIRouter(prefix="/leaderboard", tags=["Leaderboard"])

# Sample athletes, on the same scale as real performance scores
DEMO_USERS = [
    ("IronWarrior", 98.0, 12500),
    ("FitnessKing", 92.0, 11800),
    ("PowerLifter", 87.5, 10450),
    ("MuscleMaster", 83.0, 9800),
    ("GymBeast", 79.0, 9100),
    ("FitLegend", 74.0, 8500),
    ("StrongSoul", 69.0, 7800),
    ("WorkoutPro", 64.0, 7200),
    ("FitnessHero", 59.0, 6500),
]


@router.get("")
def get_leaderboard(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    workouts_by_user: dict[int, list[Workout]] = defaultdict(list)
    for w in session.exec(
        select(Workout).order_by(Workout.timestamp.desc(), Workout.id.desc())
    ):
        workouts_by_user[w.user_id].append(w)

    entries = []
    for user in session.exec(select(User)):
        workouts = workouts_by_user[user.id]
        entries.append({
            "username": user.username,
            "score": average_score(workouts[:RECENT_SETS], user.weight_kg),
            "volume": round(sum(w.reps * w.weight_kg for w in workouts), 1),
            "is_demo": False,
            "is_current_user": user.id == current_user.id,
        })

    if settings.SHOW_DEMO_USERS:
        entries.extend(
            {
                "username": name,
                "score": score,
                "volume": volume,
                "is_demo": True,
                "is_current_user": False,
            }
            for name, score, volume in DEMO_USERS
        )

    entries.sort(key=lambda e: (e["score"], e["volume"]), reverse=True)
    return [{"rank": i, **e} for i, e in enumerate(entries, start=1)]
