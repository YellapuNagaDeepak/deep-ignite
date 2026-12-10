from collections import defaultdict
from datetime import timedelta

from fastapi import APIRouter, Depends, Query
from sqlmodel import Session, select

from app.database import get_session
from app.models import User, Workout, utcnow
from app.security import get_current_user
from app.services.scoring import LEVELS, RECENT_SETS, average_score, level_for_score

router = APIRouter(prefix="/scores", tags=["Performance Scores"])


@router.get("/current")
def get_current_score(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    workouts = session.exec(
        select(Workout)
        .where(Workout.user_id == current_user.id)
        .order_by(Workout.timestamp.desc(), Workout.id.desc())
        .limit(RECENT_SETS)
    ).all()

    score = average_score(workouts, current_user.weight_kg)
    return {
        "performance_score": score,
        "level": level_for_score(score),
        "sets_evaluated": len(workouts),
        "levels": [{"name": name, "min_score": min_score} for name, min_score in LEVELS],
    }


@router.get("/trends")
def get_score_trends(
    days: int = Query(default=14, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Average score per day, for the days that have logged sets."""
    workouts = session.exec(
        select(Workout)
        .where(Workout.user_id == current_user.id)
        .where(Workout.timestamp >= utcnow() - timedelta(days=days))
    ).all()

    by_day: dict[str, list[Workout]] = defaultdict(list)
    for w in workouts:
        by_day[w.timestamp.strftime("%Y-%m-%d")].append(w)

    return [
        {
            "date": day,
            "score": average_score(by_day[day], current_user.weight_kg),
            "sets_logged": len(by_day[day])
        }
        for day in sorted(by_day)
    ]
