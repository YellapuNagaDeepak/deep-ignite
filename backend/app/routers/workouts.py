from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select, func

from app.database import get_session
from app.models import User, Workout, WorkoutCreate, WorkoutRead, utcnow
from app.security import get_current_user

router = APIRouter(prefix="/workouts", tags=["Workouts"])

@router.post("", response_model=WorkoutRead, status_code=status.HTTP_201_CREATED)
def log_workout(
    workout_data: WorkoutCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    db_workout = Workout(
        exercise_name=workout_data.exercise_name,
        reps=workout_data.reps,
        weight_kg=workout_data.weight_kg,
        form_rating=workout_data.form_rating,
        timestamp=workout_data.timestamp,
        user_id=current_user.id
    )
    session.add(db_workout)
    session.commit()
    session.refresh(db_workout)
    return db_workout

@router.get("", response_model=list[WorkoutRead])
def get_workouts(
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    statement = (
        select(Workout)
        .where(Workout.user_id == current_user.id)
        .order_by(Workout.timestamp.desc())
        .offset(offset)
        .limit(limit)
    )
    return session.exec(statement).all()

@router.delete("/{workout_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workout(
    workout_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    db_workout = session.get(Workout, workout_id)
    if not db_workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout log not found"
        )
    if db_workout.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this log"
        )
    session.delete(db_workout)
    session.commit()
    return None

@router.get("/stats")
def get_workout_stats(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    # Total sets logged
    total_sets = session.exec(
        select(func.count(Workout.id))
        .where(Workout.user_id == current_user.id)
    ).one() or 0

    # Total volume
    total_volume = session.exec(
        select(func.sum(Workout.reps * Workout.weight_kg))
        .where(Workout.user_id == current_user.id)
    ).one() or 0.0

    # Weekly consistency (number of active days in last 7 days)
    seven_days_ago = utcnow() - timedelta(days=7)
    active_days_statement = (
        select(func.count(func.distinct(func.date(Workout.timestamp))))
        .where(Workout.user_id == current_user.id)
        .where(Workout.timestamp >= seven_days_ago)
    )
    weekly_consistency_days = session.exec(active_days_statement).one() or 0
    
    # Target consistency is 4 days a week, calculate percentage (up to 100)
    consistency_percentage = min(int((weekly_consistency_days / 4) * 100), 100)

    # Exercises breakdown
    exercise_volume_statement = (
        select(Workout.exercise_name, func.sum(Workout.reps * Workout.weight_kg))
        .where(Workout.user_id == current_user.id)
        .group_by(Workout.exercise_name)
    )
    exercise_volumes = session.exec(exercise_volume_statement).all()
    
    breakdown = [{"exercise": item[0], "volume": item[1]} for item in exercise_volumes]

    return {
        "total_sets": total_sets,
        "total_volume": total_volume,
        "weekly_active_days": weekly_consistency_days,
        "weekly_consistency_percentage": consistency_percentage,
        "exercise_breakdown": breakdown
    }
