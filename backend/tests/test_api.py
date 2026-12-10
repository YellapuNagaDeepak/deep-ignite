import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlmodel import SQLModel, create_engine, Session
from sqlmodel.pool import StaticPool

# Override DB with an in-memory SQLite for testing
from app.config import Settings, settings
from app import security
from app.main import app
from app.routers import auth as auth_router
from app.services import ai_client, email_client
from app.static_site import StaticSite
from app.services.diet_calculator import calculate_macros, generate_meal_plan

@pytest.fixture(name="session")
def session_fixture():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session

@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        return session

    from app.database import get_session
    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()

# ---- Auth Tests ----

def test_signup(client: TestClient):
    response = client.post("/api/auth/signup", json={
        "username": "testlifter",
        "email": "lifter@ironlog.test",
        "password": "securepass123",
        "weight_kg": 80.0,
        "height_cm": 178.0,
        "fitness_goals": "strength",
        "dietary_preferences": "high-protein"
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_signup_duplicate_username(client: TestClient):
    payload = {
        "username": "dupuser",
        "email": "dup@ironlog.test",
        "password": "pass123"
    }
    client.post("/api/auth/signup", json=payload)
    response = client.post("/api/auth/signup", json={**payload, "email": "other@ironlog.test"})
    assert response.status_code == 400

def test_login(client: TestClient):
    client.post("/api/auth/signup", json={
        "username": "loginuser",
        "email": "login@ironlog.test",
        "password": "mypassword"
    })
    response = client.post("/api/auth/login", data={
        "username": "loginuser",
        "password": "mypassword"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data

def test_login_wrong_password(client: TestClient):
    client.post("/api/auth/signup", json={
        "username": "badpassuser",
        "email": "badpass@ironlog.test",
        "password": "correctpass"
    })
    response = client.post("/api/auth/login", data={
        "username": "badpassuser",
        "password": "wrongpass"
    })
    assert response.status_code == 401

# ---- Workout Tests ----

def _create_user_and_get_token(client: TestClient, username: str = "workoutuser") -> str:
    signup_response = client.post("/api/auth/signup", json={
        "username": username,
        "email": f"{username}@ironlog.test",
        "password": "gympass123",
        "weight_kg": 75.0,
        "height_cm": 175.0
    })
    return signup_response.json()["access_token"]

def test_log_workout(client: TestClient):
    token = _create_user_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}
    response = client.post("/api/workouts", json={
        "exercise_name": "Deadlift",
        "reps": 5,
        "weight_kg": 140.0,
        "form_rating": 5
    }, headers=headers)
    assert response.status_code == 201
    data = response.json()
    assert data["exercise_name"] == "Deadlift"
    assert data["weight_kg"] == 140.0

def test_get_workouts(client: TestClient):
    token = _create_user_and_get_token(client, "getworkoutuser")
    headers = {"Authorization": f"Bearer {token}"}
    # Log two sets
    client.post("/api/workouts", json={"exercise_name": "Squat", "reps": 3, "weight_kg": 120.0, "form_rating": 4}, headers=headers)
    client.post("/api/workouts", json={"exercise_name": "Bench Press", "reps": 8, "weight_kg": 80.0, "form_rating": 5}, headers=headers)
    response = client.get("/api/workouts", headers=headers)
    assert response.status_code == 200
    assert len(response.json()) == 2

def test_get_stats(client: TestClient):
    token = _create_user_and_get_token(client, "statsuser")
    headers = {"Authorization": f"Bearer {token}"}
    client.post("/api/workouts", json={"exercise_name": "OHP", "reps": 5, "weight_kg": 60.0, "form_rating": 4}, headers=headers)
    response = client.get("/api/workouts/stats", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total_sets"] == 1
    assert data["total_volume"] == 300.0  # 5 reps * 60kg

# ---- Score Tests ----

def test_score_no_workouts(client: TestClient):
    token = _create_user_and_get_token(client, "scoreempty")
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/scores/current", headers=headers)
    assert response.status_code == 200
    assert response.json()["performance_score"] == 0.0
    assert response.json()["level"] == "Spark"
    assert response.json()["levels"][1] == {"name": "Ember", "min_score": 15}

def test_score_with_workouts(client: TestClient):
    token = _create_user_and_get_token(client, "scorelifter")
    headers = {"Authorization": f"Bearer {token}"}
    client.post("/api/workouts", json={"exercise_name": "Squat", "reps": 5, "weight_kg": 100.0, "form_rating": 5}, headers=headers)
    response = client.get("/api/scores/current", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["performance_score"] > 0
    assert "level" in data


# ---- Helpers ----

def _auth(client: TestClient, username: str) -> dict:
    return {"Authorization": f"Bearer {_create_user_and_get_token(client, username)}"}

def _log(client: TestClient, headers: dict, **overrides) -> dict:
    body = {"exercise_name": "Squat", "reps": 5, "weight_kg": 75.0, "form_rating": 5, **overrides}
    response = client.post("/api/workouts", json=body, headers=headers)
    assert response.status_code == 201
    return response.json()

# ---- Workout Validation Tests ----

@pytest.mark.parametrize("bad", [{"reps": 0}, {"reps": -5}, {"weight_kg": -10}, {"form_rating": 6}])
def test_workout_rejects_invalid_values(client: TestClient, bad: dict):
    headers = _auth(client, "badvalues")
    body = {"exercise_name": "Squat", "reps": 5, "weight_kg": 100, "form_rating": 5, **bad}
    assert client.post("/api/workouts", json=body, headers=headers).status_code == 422

def test_workout_timestamps_are_utc(client: TestClient):
    headers = _auth(client, "tzuser")
    workout = _log(client, headers, timestamp="2026-01-01T12:00:00+05:30")
    assert workout["timestamp"] == "2026-01-01T06:30:00Z"

def test_cannot_delete_another_users_workout(client: TestClient):
    owner, other = _auth(client, "owner"), _auth(client, "other")
    workout_id = _log(client, owner)["id"]
    assert client.delete(f"/api/workouts/{workout_id}", headers=other).status_code == 403
    assert client.delete(f"/api/workouts/{workout_id}", headers=owner).status_code == 204
    assert client.get("/api/workouts", headers=owner).json() == []

# ---- Signup and Profile Tests ----

@pytest.mark.parametrize("bad", [
    {"email": "not-an-email"}, {"password": "short"}, {"password": "x" * 73}, {"username": "a b"},
])
def test_signup_rejects_invalid_input(client: TestClient, bad: dict):
    body = {"username": "validname", "email": "valid@ironlog.test", "password": "goodpass1", **bad}
    assert client.post("/api/auth/signup", json=body).status_code == 422

def test_password_is_never_printed(client: TestClient, capsys):
    _create_user_and_get_token(client, "quietuser")
    assert "gympass123" not in capsys.readouterr().out

def test_requires_valid_token(client: TestClient):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer junk"}).status_code == 401

def test_update_profile(client: TestClient):
    headers = _auth(client, "profileuser")
    changes = {"weight_kg": 82.5, "fitness_goals": "hypertrophy"}
    assert client.put("/api/auth/profile", json=changes, headers=headers).status_code == 200
    me = client.get("/api/auth/me", headers=headers).json()
    assert (me["weight_kg"], me["fitness_goals"], me["height_cm"]) == (82.5, "hypertrophy", 175.0)
    assert "hashed_password" not in me

def test_update_profile_duplicate_email(client: TestClient):
    _auth(client, "firstuser")
    headers = _auth(client, "seconduser")
    response = client.put("/api/auth/profile", json={"email": "firstuser@ironlog.test"}, headers=headers)
    assert response.status_code == 400

# ---- Trend and Leaderboard Tests ----

def test_trends(client: TestClient):
    headers = _auth(client, "trenduser")
    _log(client, headers)
    _log(client, headers, reps=10)
    trends = client.get("/api/scores/trends?days=7", headers=headers).json()
    assert [(t["score"], t["sets_logged"]) for t in trends] == [(75.0, 2)]

def test_leaderboard_uses_real_scores(client: TestClient):
    strong, weak = _auth(client, "strong"), _auth(client, "weaker")
    _log(client, strong, reps=12)
    _log(client, weak, reps=1)
    board = client.get("/api/leaderboard", headers=weak).json()
    assert [e["rank"] for e in board] == list(range(1, len(board) + 1))
    assert (board[0]["username"], board[0]["score"], board[0]["volume"]) == ("strong", 120.0, 900.0)
    assert [e["username"] for e in board if e["is_current_user"]] == ["weaker"]
    assert any(e["is_demo"] for e in board)

def test_leaderboard_score_matches_dashboard(client: TestClient):
    headers = _auth(client, "matchuser")
    for reps in range(1, 13):  # more than the 10 sets that count
        _log(client, headers, reps=reps)
    score = client.get("/api/scores/current", headers=headers).json()["performance_score"]
    board = client.get("/api/leaderboard", headers=headers).json()
    assert next(e["score"] for e in board if e["is_current_user"]) == score

def test_leaderboard_without_demo_users(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "SHOW_DEMO_USERS", False)
    board = client.get("/api/leaderboard", headers=_auth(client, "onlyuser")).json()
    assert [e["username"] for e in board] == ["onlyuser"]

# ---- Dietician Tests ----

PLAN = {"age": 30, "gender": "male", "activity_level": "moderate", "goal": "maintain"}

def test_diet_plan(client: TestClient):
    headers = _auth(client, "planuser")
    plan = client.post("/api/dietician/plan", json=PLAN, headers=headers).json()
    assert plan["bmr"] == pytest.approx(1698.75, abs=0.06)
    total = plan["protein"] * 4 + plan["carbs"] * 4 + plan["fat"] * 9
    assert total == pytest.approx(plan["calories"], abs=2)

def test_diet_plan_respects_vegetarian_preference(client: TestClient):
    headers = _auth(client, "veguser")
    client.put("/api/auth/profile", json={"dietary_preferences": "vegetarian"}, headers=headers)
    for goal in ("bulk", "cut", "maintain"):
        plan = client.post("/api/dietician/plan", json={**PLAN, "goal": goal}, headers=headers).json()
        foods = " ".join(i["name"] for items in plan["meal_plan"].values() for i in items).lower()
        assert not any(f in foods for f in ("chicken", "fish", "beef", "salmon", "egg"))

@pytest.mark.parametrize("preference", [None, "vegetarian", "keto"])
@pytest.mark.parametrize("goal", ["bulk", "cut", "maintain"])
@pytest.mark.parametrize("weight, calories", [(50, 1500), (75, 2300), (95, 3000)])
def test_meal_portions_match_targets(preference, goal, weight, calories):
    targets = calculate_macros(calories, weight, preference)
    meals, totals = generate_meal_plan(goal, preference, *targets)
    assert all(item["grams"] > 0 for items in meals.values() for item in items)
    assert totals["calories"] == pytest.approx(calories, rel=0.05)
    assert totals["protein"] == pytest.approx(targets[0], rel=0.15)

def test_macros_never_negative():
    protein, carbs, fat = calculate_macros(calories=1500, weight=150)
    assert carbs == 0
    assert protein * 4 + fat * 9 == pytest.approx(1500)

def test_diet_plan_needs_profile_and_valid_input(client: TestClient):
    headers = _auth(client, "incomplete")
    assert client.post("/api/dietician/plan", json={**PLAN, "goal": "x"}, headers=headers).status_code == 422
    client.put("/api/auth/profile", json={"weight_kg": None}, headers=headers)
    assert client.post("/api/dietician/plan", json=PLAN, headers=headers).status_code == 400

def test_chat_offline_history_and_clear(client: TestClient):
    headers = _auth(client, "chatuser")
    reply = client.post("/api/dietician/chat", json={"content": "Hi"}, headers=headers)
    assert "OFFLINE MODE" in reply.json()["content"]
    history = client.get("/api/dietician/history", headers=headers).json()
    assert [m["role"] for m in history] == ["user", "assistant"]
    client.delete("/api/dietician/history", headers=headers)
    assert client.get("/api/dietician/history", headers=headers).json() == []

def test_history_returns_latest_messages(client: TestClient):
    headers = _auth(client, "longchat")
    for i in range(30):
        client.post("/api/dietician/chat", json={"content": f"question {i}"}, headers=headers)
    history = client.get("/api/dietician/history", headers=headers).json()
    assert len(history) == 50
    assert history[-2]["content"] == "question 29"

def _broken_provider(*_):
    raise RuntimeError("secret provider details")

def test_chat_falls_back_to_second_provider(client: TestClient, monkeypatch):
    seen = []
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "fake")
    monkeypatch.setattr(settings, "ANTHROPIC_API_KEY", "fake")
    monkeypatch.setattr(ai_client, "_ask_gemini", _broken_provider)
    monkeypatch.setattr(ai_client, "_ask_claude", lambda system, msgs: seen.append(msgs) or "Eat well")
    headers = _auth(client, "fallback")
    client.post("/api/dietician/chat", json={"content": "One"}, headers=headers)
    reply = client.post("/api/dietician/chat", json={"content": "Two"}, headers=headers)
    assert reply.json()["content"] == "Eat well"
    assert [m["content"] for m in seen[1]] == ["One", "Eat well", "Two"]

def test_chat_provider_failure_is_502_and_saves_nothing(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "fake")
    monkeypatch.setattr(ai_client, "_ask_gemini", _broken_provider)
    headers = _auth(client, "failchat")
    response = client.post("/api/dietician/chat", json={"content": "Hi"}, headers=headers)
    assert response.status_code == 502
    assert "secret" not in response.text
    assert client.get("/api/dietician/history", headers=headers).json() == []

# ---- Deployment Tests ----

@pytest.mark.parametrize("url", ["postgres://u:p@host/db", "postgresql://u:p@host/db"])
def test_postgres_urls_use_psycopg(url: str):
    assert Settings(DATABASE_URL=url).DATABASE_URL == "postgresql+psycopg://u:p@host/db"

def test_static_site(tmp_path):
    (tmp_path / "index.html").write_text("home")
    (tmp_path / "workouts.html").write_text("workouts page")
    (tmp_path / "workouts").mkdir()
    (tmp_path / "404.html").write_text("not found page")
    site = FastAPI()
    site.mount("/", StaticSite(directory=tmp_path, html=True))
    web = TestClient(site)
    assert web.get("/").text == "home"
    assert web.get("/workouts").text == "workouts page"
    assert web.get("/nope").status_code == 404
    assert web.get("/nope").text == "not found page"
    assert web.get("/api/nope").json() == {"detail": "Not Found"}

# ---- Password Reset Tests ----

@pytest.fixture(name="outbox")
def outbox_fixture(monkeypatch):
    sent = []

    def fake_post(url, *, headers, json, timeout):
        sent.append(json)
        return httpx.Response(201, json={"messageId": "1"})

    monkeypatch.setattr(settings, "BREVO_API_KEY", "fake")
    monkeypatch.setattr(settings, "EMAIL_FROM", "noreply@site.test")
    monkeypatch.setattr(email_client.httpx, "post", fake_post)
    auth_router._last_reset_email.clear()
    return sent

def _forgot(client: TestClient, email: str):
    return client.post("/api/auth/forgot-password", json={"email": email})

def _reset(client: TestClient, token: str, password: str = "brandnew123"):
    return client.post("/api/auth/reset-password", json={"token": token, "password": password})

def _token_from(email: dict) -> str:
    return email["textContent"].split("https://site.test/reset-password#token=")[1].split()[0]

def _login(client: TestClient, username: str, password: str) -> int:
    return client.post("/api/auth/login", data={"username": username, "password": password}).status_code

def test_password_reset(client: TestClient, outbox):
    old_session = _auth(client, "forgetful")
    assert _forgot(client, "Forgetful@ironlog.test").status_code == 200
    assert outbox[0]["to"] == [{"email": "forgetful@ironlog.test"}]
    token = _token_from(outbox[0])

    assert _reset(client, token, "short").status_code == 422
    assert _reset(client, token).status_code == 200
    assert _login(client, "forgetful", "gympass123") == 401
    assert _login(client, "forgetful", "brandnew123") == 200
    # The link works once, and existing sessions are logged out
    assert _reset(client, token, "another123").status_code == 400
    assert client.get("/api/auth/me", headers=old_session).status_code == 401

def test_forgot_password_does_not_reveal_accounts(client: TestClient, outbox):
    _auth(client, "realuser")
    known, unknown = _forgot(client, "realuser@ironlog.test"), _forgot(client, "nobody@ironlog.test")
    assert (known.status_code, known.json()) == (unknown.status_code, unknown.json())
    assert len(outbox) == 1

def test_forgot_password_cooldown(client: TestClient, outbox):
    _auth(client, "flooded")
    for _ in range(3):
        _forgot(client, "flooded@ironlog.test")
    assert len(outbox) == 1

def test_reset_and_access_tokens_are_not_interchangeable(client: TestClient, outbox):
    headers = _auth(client, "mixup")
    _forgot(client, "mixup@ironlog.test")
    reset_token = _token_from(outbox[0])
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {reset_token}"}).status_code == 401
    assert _reset(client, headers["Authorization"].removeprefix("Bearer ")).status_code == 400
    assert _reset(client, "junk").status_code == 400

def test_expired_reset_link(client: TestClient, outbox, monkeypatch):
    monkeypatch.setattr(security, "RESET_TOKEN_MINUTES", -1)
    _auth(client, "tooslow")
    _forgot(client, "tooslow@ironlog.test")
    assert _reset(client, _token_from(outbox[0])).status_code == 400

def test_forgot_password_without_email_setup(client: TestClient):
    assert _forgot(client, "anyone@ironlog.test").status_code == 503


def test_level_names():
    from app.services.scoring import level_for_score

    levels = {0: "Spark", 14.9: "Spark", 15: "Ember", 40: "Blaze", 70: "Inferno", 100: "Supernova"}
    assert {score: level_for_score(score) for score in levels} == levels
