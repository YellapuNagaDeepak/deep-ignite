from app.models import Workout

DEFAULT_BODYWEIGHT_KG = 75.0  # used when the profile has no weight
RECENT_SETS = 10  # the performance score averages this many latest sets

FORM_MULTIPLIERS = {5: 1.0, 4: 0.9, 3: 0.8, 2: 0.6, 1: 0.4}


def calculate_set_score(workout: Workout, bodyweight: float | None) -> float:
    if not bodyweight or bodyweight <= 0:
        bodyweight = DEFAULT_BODYWEIGHT_KG

    form_mult = FORM_MULTIPLIERS.get(workout.form_rating, 0.8)
    intensity = workout.weight_kg / bodyweight
    return round(workout.reps * intensity * form_mult * 10, 1)


def average_score(workouts: list[Workout], bodyweight: float | None) -> float:
    if not workouts:
        return 0.0
    total = sum(calculate_set_score(w, bodyweight) for w in workouts)
    return round(total / len(workouts), 1)


def level_for_score(score: float) -> str:
    if score >= 100:
        return "Elite Lifter"
    if score >= 70:
        return "Advanced"
    if score >= 40:
        return "Intermediate"
    if score >= 15:
        return "Intermediate Novice"
    return "Novice"
