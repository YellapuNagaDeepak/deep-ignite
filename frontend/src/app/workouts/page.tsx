"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "../../components/Navigation";
import { api, errorMessage, getToken } from "../../lib/api";
import styles from "../../styles/workouts.module.css";
import { Trash2, Dumbbell } from "lucide-react";

interface WorkoutLog {
  id: number;
  exercise_name: string;
  reps: number;
  weight_kg: number;
  form_rating: number;
  timestamp: string;
}

export default function WorkoutsPage() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState<WorkoutLog[]>([]);
  const [exercise, setExercise] = useState("Squat");
  const [reps, setReps] = useState<number | "">("");
  const [weight, setWeight] = useState<number | "">("");
  const [formRating, setFormRating] = useState(5);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    const load = async () => {
      try {
        setWorkouts(await api<WorkoutLog[]>("/workouts"));
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reps || !weight) {
      setError("Please fill out both reps and weight.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const workout = await api<WorkoutLog>("/workouts", {
        method: "POST",
        json: {
          exercise_name: exercise,
          reps: Number(reps),
          weight_kg: Number(weight),
          form_rating: formRating,
        },
      });

      setWorkouts((prev) => [workout, ...prev]);
      setReps("");
      setWeight("");
      setFormRating(5);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this log?")) return;

    try {
      await api(`/workouts/${id}`, { method: "DELETE" });
      setWorkouts((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className={styles.container}>
      <Navigation />

      <main className={styles.mainContent + " fade-in"}>
        <h1 className={styles.pageTitle}>Workout Logging</h1>

        {/* Form panel */}
        <div className={styles.formCard}>
          <h2 className={styles.cardTitle}>Log Workout Set</h2>
          {error && <div style={{ color: "#F87171", fontSize: "0.875rem", backgroundColor: "rgba(239,68,68,0.1)", padding: "10px", borderRadius: "6px" }}>{error}</div>}

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="exercise">
                Exercise
              </label>
              <select
                className={styles.select}
                id="exercise"
                value={exercise}
                onChange={(e) => setExercise(e.target.value)}
              >
                <option value="Squat">Squat</option>
                <option value="Bench Press">Bench Press</option>
                <option value="Deadlift">Deadlift</option>
                <option value="Overhead Press">Overhead Press</option>
                <option value="Barbell Row">Barbell Row</option>
                <option value="Pull-ups">Pull-ups</option>
                <option value="Incline Bench">Incline Bench</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="weight">
                Weight (kg)
              </label>
              <input
                className={styles.input}
                id="weight"
                type="number"
                step="any"
                min="0.5"
                max="1000"
                placeholder="e.g. 80"
                value={weight}
                onChange={(e) => setWeight(e.target.value === "" ? "" : Number(e.target.value))}
                required
              />
              {exercise === "Pull-ups" && (
                <span className={styles.dateText}>
                  Enter your bodyweight plus any added weight.
                </span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="reps">
                Reps
              </label>
              <input
                className={styles.input}
                id="reps"
                type="number"
                min="1"
                max="1000"
                placeholder="e.g. 8"
                value={reps}
                onChange={(e) => setReps(e.target.value === "" ? "" : Number(e.target.value))}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="formRating">
                Form Quality
              </label>
              <select
                className={styles.select}
                id="formRating"
                value={formRating}
                onChange={(e) => setFormRating(Number(e.target.value))}
              >
                <option value={5}>5/5 - Perfect Technique</option>
                <option value={4}>4/5 - Minor Breakdown</option>
                <option value={3}>3/5 - Significant Breakdown</option>
                <option value={2}>2/5 - Sloppy Form</option>
                <option value={1}>1/5 - Injury Risk / Fail</option>
              </select>
            </div>

            <button className={styles.button} type="submit" disabled={submitting}>
              {submitting ? "Logging..." : "LOG SET"}
            </button>
          </form>
        </div>

        {/* History panel */}
        <div className={styles.historyCard}>
          <h2 className={styles.cardTitle}>Recent Sets History</h2>

          {loading ? (
            <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "20px" }}>Loading logs...</div>
          ) : workouts.length > 0 ? (
            <div className={styles.historyList}>
              {workouts.map((w) => (
                <div key={w.id} className={styles.workoutItem}>
                  <div className={styles.workoutDetails}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <Dumbbell size={16} className={styles.accentValue} />
                      <span className={styles.exerciseName}>{w.exercise_name}</span>
                      <span className={styles.formBadge}>Form: {w.form_rating}/5</span>
                    </div>
                    <span className={styles.setMetrics + " mono-font"}>
                      <span className={styles.accentValue}>{w.weight_kg}</span> kg ×{" "}
                      <span className={styles.accentValue}>{w.reps}</span> reps (
                      <span className={styles.accentValue}>{(w.weight_kg * w.reps).toFixed(0)}</span> kg volume)
                    </span>
                    <span className={styles.dateText}>{formatDate(w.timestamp)}</span>
                  </div>
                  <button className={styles.deleteBtn} aria-label={`Delete ${w.exercise_name} set`} onClick={() => handleDelete(w.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.noLogs}>
              No workouts logged yet. Use the form to log your first set!
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
