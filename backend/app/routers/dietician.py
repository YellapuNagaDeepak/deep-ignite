from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, delete, select

from app.database import get_session
from app.models import (
    ChatMessage,
    ChatMessageRead,
    ChatRequest,
    DietPlanRequest,
    DietPlanResponse,
    User,
    Workout,
    utcnow,
)
from app.security import get_current_user
from app.services import ai_client
from app.services.diet_calculator import (
    calculate_bmr,
    calculate_calories,
    calculate_macros,
    calculate_tdee,
    calculate_water,
    generate_meal_plan,
)

router = APIRouter(prefix="/dietician", tags=["AI Dietician"])


def _recent_messages(session: Session, user_id: int, limit: int) -> list[ChatMessage]:
    """The latest `limit` messages, oldest first."""
    messages = session.exec(
        select(ChatMessage)
        .where(ChatMessage.user_id == user_id)
        .order_by(ChatMessage.timestamp.desc(), ChatMessage.id.desc())
        .limit(limit)
    ).all()
    return list(reversed(messages))


def _client_context(user: User, session: Session) -> str:
    bmi = "Not specified"
    if user.weight_kg and user.height_cm:
        bmi = f"{user.weight_kg / (user.height_cm / 100) ** 2:.1f}"

    workouts = session.exec(
        select(Workout)
        .where(Workout.user_id == user.id)
        .where(Workout.timestamp >= utcnow() - timedelta(days=7))
    ).all()
    volume = sum(w.reps * w.weight_kg for w in workouts)

    weight = f"{user.weight_kg} kg" if user.weight_kg else "Not specified"
    height = f"{user.height_cm} cm" if user.height_cm else "Not specified"
    return (
        f"- **BMI:** {bmi}\n"
        f"- **Weight:** {weight}\n"
        f"- **Height:** {height}\n"
        f"- **Goal:** {user.fitness_goals or 'General fitness'}\n"
        f"- **Dietary preference:** {user.dietary_preferences or 'No specific restriction'}\n"
        f"- **Last 7 days:** {len(workouts)} sets, {volume:,.0f} kg total volume\n"
    )


@router.get("/history", response_model=list[ChatMessageRead])
def get_chat_history(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    return _recent_messages(session, current_user.id, limit=50)


# A plain `def`, so the slow provider call runs in a worker thread
@router.post("/chat", response_model=ChatMessageRead)
def chat_with_dietician(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    asked_at = utcnow()
    context = _client_context(current_user, session)

    if ai_client.is_configured():
        system_prompt = (
            "You are the Deep Ignite AI Dietician, a professional sports "
            "nutrition coach giving science-backed, personalized advice.\n\n"
            f"Your client:\n{context}\n"
            "Take their training volume into account. Where relevant, cover macro "
            "adjustments, hydration, post-workout intake and calorie targets that "
            "support their goal. Suggest a doctor or registered dietitian for "
            "medical conditions.\n"
            "Format answers with short headers, bold text and bullet points."
        )
        messages = [
            {"role": m.role, "content": m.content}
            for m in _recent_messages(session, current_user.id, limit=10)
        ]
        # Providers require the conversation to open with the user
        while messages and messages[0]["role"] != "user":
            messages.pop(0)
        messages.append({"role": "user", "content": payload.content})

        try:
            reply = ai_client.generate_reply(system_prompt, messages)
        except ai_client.AIProviderError:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="The AI dietician is unavailable right now. Please try again."
            )
    else:
        reply = (
            "**[OFFLINE MODE] Deep Ignite AI Dietician**\n\n"
            "No AI API key is configured, so I can't answer questions yet. "
            "This is what I know about you:\n\n"
            f"{context}\n"
            "The Diet Plan tab works without a key. For live coaching, add "
            "GEMINI_API_KEY or ANTHROPIC_API_KEY to backend/.env and restart."
        )

    # Saved together, so a failed request leaves no unanswered question behind
    session.add(ChatMessage(
        role="user", content=payload.content, timestamp=asked_at, user_id=current_user.id
    ))
    session.flush()
    assistant_msg = ChatMessage(role="assistant", content=reply, user_id=current_user.id)
    session.add(assistant_msg)
    session.commit()
    session.refresh(assistant_msg)
    return assistant_msg


@router.delete("/history")
def clear_chat_history(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    session.exec(delete(ChatMessage).where(ChatMessage.user_id == current_user.id))
    session.commit()
    return {"message": "Chat history cleared successfully."}


@router.post("/plan", response_model=DietPlanResponse)
def generate_diet_plan(
    payload: DietPlanRequest,
    current_user: User = Depends(get_current_user),
):
    weight = current_user.weight_kg
    height = current_user.height_cm
    if not weight or not height:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please update your height and weight in your profile first."
        )

    preference = current_user.dietary_preferences
    bmr = calculate_bmr(weight, height, payload.age, payload.gender)
    tdee = calculate_tdee(bmr, payload.activity_level)
    calories = calculate_calories(tdee, payload.goal, payload.gender)
    protein, carbs, fat = calculate_macros(calories, weight, preference)
    meals, totals = generate_meal_plan(payload.goal, preference, protein, carbs, fat)

    return DietPlanResponse(
        bmr=round(bmr, 1),
        tdee=round(tdee, 1),
        calories=round(calories, 1),
        protein=round(protein, 1),
        carbs=round(carbs, 1),
        fat=round(fat, 1),
        water_liters=calculate_water(weight),
        meal_plan=meals,
        meal_totals=totals,
    )
