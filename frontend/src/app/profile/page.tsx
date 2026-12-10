"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "../../components/Navigation";
import { api, errorMessage, getToken, type UserProfile } from "../../lib/api";
import { DIETARY_PREFERENCES, FITNESS_GOALS } from "../../lib/profileOptions";
import form from "../../styles/workouts.module.css";
import styles from "../../styles/profile.module.css";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [email, setEmail] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [goal, setGoal] = useState("");
  const [preference, setPreference] = useState("");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    const load = async () => {
      try {
        const data = await api<UserProfile>("/auth/me");
        setProfile(data);
        setEmail(data.email);
        setWeight(data.weight_kg?.toString() ?? "");
        setHeight(data.height_cm?.toString() ?? "");
        setGoal(data.fitness_goals ?? "");
        setPreference(data.dietary_preferences ?? "");
      } catch (err) {
        setError(errorMessage(err));
      }
    };
    load();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      await api<UserProfile>("/auth/profile", {
        method: "PUT",
        json: {
          email,
          weight_kg: weight ? parseFloat(weight) : null,
          height_cm: height ? parseFloat(height) : null,
          fitness_goals: goal || null,
          dietary_preferences: preference || null,
        },
      });
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={form.container}>
      <Navigation />

      <main className={`${styles.mainContent} fade-in`}>
        <h1 className={form.pageTitle}>Profile</h1>

        <div className={styles.card}>
          <h2 className={form.cardTitle}>{profile?.username ?? "Your details"}</h2>

          {error && <div className={styles.error} role="alert">{error}</div>}
          {saved && <div className={styles.success} role="status">Profile saved.</div>}

          {profile && (
            <form className={form.form} onSubmit={handleSubmit}>
              <div className={form.formGroup}>
                <label className={form.label} htmlFor="email">Email</label>
                <input
                  className={form.input}
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className={styles.row}>
                <div className={form.formGroup}>
                  <label className={form.label} htmlFor="weight">Weight (kg)</label>
                  <input
                    className={form.input}
                    id="weight"
                    type="number"
                    step="0.1"
                    min="20"
                    max="400"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
                <div className={form.formGroup}>
                  <label className={form.label} htmlFor="height">Height (cm)</label>
                  <input
                    className={form.input}
                    id="height"
                    type="number"
                    step="0.1"
                    min="90"
                    max="260"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                  />
                </div>
              </div>

              <div className={form.formGroup}>
                <label className={form.label} htmlFor="goal">Fitness Goal</label>
                <select
                  className={form.select}
                  id="goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                >
                  <option value="">Not set</option>
                  {FITNESS_GOALS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div className={form.formGroup}>
                <label className={form.label} htmlFor="preference">Dietary Preference</label>
                <select
                  className={form.select}
                  id="preference"
                  value={preference}
                  onChange={(e) => setPreference(e.target.value)}
                >
                  <option value="">Not set</option>
                  {DIETARY_PREFERENCES.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <button className={form.button} type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
