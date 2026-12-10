# Deep Ignite (Iron Log)

A fitness tracker: log lifting sets, follow your performance score, compare
yourself on a leaderboard, and get diet plans and AI nutrition coaching.

- `backend/`: FastAPI, SQLModel, SQLite
- `frontend/`: Next.js, React, Chart.js

## Setup

You need Python 3.12 and Node.js 20.9 or later. Commands are for PowerShell.

Backend:

```powershell
cd backend
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env    # then set SECRET_KEY, see the comments in the file
```

Frontend:

```powershell
cd frontend
npm install
```

## Run

Use two terminals:

```powershell
cd backend
.venv\Scripts\python -m uvicorn app.main:app --reload
```

```powershell
cd frontend
npm run dev
```

Open http://localhost:3000. API docs are at http://localhost:8000/docs.

## Deploy

One Docker container serves both the API and the website. `render.yaml` sets it up
on [Render](https://render.com), with data stored in [Neon](https://neon.com) Postgres.

1. Push this repository to GitHub.
2. Create a Neon project and copy its connection string.
3. In Render, choose New > Blueprint and select the repository. Paste the
   connection string as `DATABASE_URL`, and optionally a `GEMINI_API_KEY`.

Later pushes to GitHub redeploy automatically. Free Render services sleep after 15
minutes without traffic, and the next visit takes about a minute to load.

## AI dietician

The chat needs `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` in `backend/.env`.
With both set, Gemini is tried first and Claude is the backup. With neither, the
chat replies in offline mode. The Diet Plan tab never needs a key.

With a key set, chat messages are sent to that provider along with the user's
weight, height, goals and weekly training volume.

## Password reset emails

"Forgot password" sends email through [Brevo](https://www.brevo.com). Set
`BREVO_API_KEY` and `EMAIL_FROM` (a sender verified in Brevo), in `backend/.env`
locally or under Environment in Render. Reset links last 30 minutes and work once.
Resetting a password logs out every device.

## Performance score

Each set scores `reps x (weight / bodyweight) x form multiplier x 10`. Your score
is the average of your last 10 sets. Bodyweight defaults to 75 kg if your profile
has none.

Levels: Spark (below 15), Ember (15), Blaze (40), Inferno (70),
Supernova (100 and above).

The leaderboard includes sample athletes marked "Demo". Set
`SHOW_DEMO_USERS=false` in `backend/.env` to remove them.

## Exercise library

The exercises on the Workouts page are in `frontend/src/lib/exercises.ts`. Their
photos, in `frontend/public/exercises/`, come from
[free-exercise-db](https://github.com/yuhonas/free-exercise-db), which is published
under the Unlicense.

## Checks

```powershell
cd backend
.venv\Scripts\python -m pytest
```

```powershell
cd frontend
npm run lint
npm run build
```
