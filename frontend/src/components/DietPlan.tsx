"use client";

import React, { useState } from "react";
import Link from "next/link";
import { api, errorMessage } from "../lib/api";
import form from "../styles/workouts.module.css";
import styles from "../styles/dietPlan.module.css";

interface MealItem {
  name: string;
  grams: number;
  pieces: number | null;
}

interface Plan {
  bmr: number;
  tdee: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water_liters: number;
  meal_plan: Record<string, MealItem[]>;
  meal_totals: { calories: number; protein: number; carbs: number; fat: number };
}

export default function DietPlan() {
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("male");
  const [activity, setActivity] = useState("moderate");
  const [goal, setGoal] = useState("maintain");

  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setPlan(
        await api<Plan>("/dietician/plan", {
          method: "POST",
          json: { age: Number(age), gender, activity_level: activity, goal },
        })
      );
    } catch (err) {
      setPlan(null);
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const stats = plan && [
    { label: "Daily calories", value: `${Math.round(plan.calories)} kcal` },
    { label: "Protein", value: `${Math.round(plan.protein)} g` },
    { label: "Carbs", value: `${Math.round(plan.carbs)} g` },
    { label: "Fat", value: `${Math.round(plan.fat)} g` },
    { label: "Water", value: `${plan.water_liters} L` },
    { label: "At rest (BMR)", value: `${Math.round(plan.bmr)} kcal` },
    { label: "Maintenance (TDEE)", value: `${Math.round(plan.tdee)} kcal` },
  ];

  return (
    <div className={styles.layout}>
      <div className={form.formCard}>
        <h2 className={form.cardTitle}>Your Details</h2>
        {error && (
          <div className={styles.error} role="alert">
            {error}{" "}
            {error.includes("profile") && <Link href="/profile">Open profile</Link>}
          </div>
        )}
        <form className={form.form} onSubmit={handleSubmit}>
          <div className={form.formGroup}>
            <label className={form.label} htmlFor="age">Age</label>
            <input
              className={form.input}
              id="age"
              type="number"
              min="13"
              max="100"
              placeholder="e.g. 25"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              required
            />
          </div>

          <div className={form.formGroup}>
            <label className={form.label} htmlFor="gender">Sex (for the BMR formula)</label>
            <select
              className={form.select}
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div className={form.formGroup}>
            <label className={form.label} htmlFor="activity">Activity Level</label>
            <select
              className={form.select}
              id="activity"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
            >
              <option value="sedentary">Sedentary (little exercise)</option>
              <option value="light">Light (1-3 days/week)</option>
              <option value="moderate">Moderate (3-5 days/week)</option>
              <option value="active">Active (6-7 days/week)</option>
              <option value="very_active">Very active (physical job)</option>
            </select>
          </div>

          <div className={form.formGroup}>
            <label className={form.label} htmlFor="planGoal">Goal</label>
            <select
              className={form.select}
              id="planGoal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            >
              <option value="bulk">Bulk (gain muscle)</option>
              <option value="maintain">Maintain</option>
              <option value="cut">Cut (lose fat)</option>
            </select>
          </div>

          <button className={form.button} type="submit" disabled={loading}>
            {loading ? "Calculating..." : "Generate Plan"}
          </button>
        </form>
      </div>

      <div className={form.historyCard}>
        <h2 className={form.cardTitle}>Daily Plan</h2>
        {plan && stats ? (
          <>
            <div className={styles.stats}>
              {stats.map((s) => (
                <div key={s.label} className={styles.stat}>
                  <div className={styles.statValue}>{s.value}</div>
                  <div className={styles.statLabel}>{s.label}</div>
                </div>
              ))}
            </div>
            <div className={styles.meals}>
              {Object.entries(plan.meal_plan).map(([meal, foods]) => (
                <div key={meal} className={styles.meal}>
                  <h3>{meal}</h3>
                  <ul>
                    {foods.map((food) => (
                      <li key={food.name}>
                        <span>{food.name}</span>
                        <span className={styles.grams}>
                          {food.grams} g
                          {food.pieces && ` (${food.pieces} ${food.pieces === 1 ? "egg" : "eggs"})`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className={styles.totals}>
              These meals add up to about <strong>{plan.meal_totals.calories} kcal</strong>:{" "}
              {plan.meal_totals.protein} g protein, {plan.meal_totals.carbs} g carbs and{" "}
              {plan.meal_totals.fat} g fat.
            </p>
            <p className={styles.note}>
              Estimates based on your profile&apos;s weight, height and dietary
              preference. Weigh food as marked, cooked or dry, because the weight
              changes with cooking. This is not medical advice.
            </p>
          </>
        ) : (
          <div className={form.noLogs}>
            Fill in your details to get calorie, macro and meal targets.
          </div>
        )}
      </div>
    </div>
  );
}
