"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dumbbell } from "lucide-react";
import PasswordInput from "../../components/PasswordInput";
import { api, errorMessage, getToken, setToken } from "../../lib/api";
import { DIETARY_PREFERENCES, FITNESS_GOALS } from "../../lib/profileOptions";
import styles from "../../styles/auth.module.css";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Profile settings
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [goal, setGoal] = useState("strength");
  const [preference, setPreference] = useState("high-protein");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getToken()) {
      router.push("/");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await api<{ access_token: string }>("/auth/signup", {
        method: "POST",
        json: {
          username,
          email,
          password,
          weight_kg: weight ? parseFloat(weight) : null,
          height_cm: height ? parseFloat(height) : null,
          fitness_goals: goal,
          dietary_preferences: preference,
        },
      });
      setToken(data.access_token);
      router.push("/");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageWrapper} style={{ minHeight: "120vh", padding: "40px 24px" }}>
      <div className={styles.card} style={{ maxWidth: "500px" }}>
        <div className={styles.logoTitle}>
          <Dumbbell className={styles.logoIcon} size={36} />
          <span className="display-font">
            DEEP <span className={styles.orangeText}>IGNITE</span>
          </span>
        </div>
        <p className={styles.subtitle}>Create your profile to start tracking workouts and customize AI diet plans</p>

        {error && <div className={styles.error}>{error}</div>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="username">
              Username *
            </label>
            <input
              className={styles.input}
              id="username"
              type="text"
              placeholder="Letters, numbers, _ . -"
              minLength={3}
              maxLength={30}
              pattern="[A-Za-z0-9_.\-]+"
              title="Letters, numbers, underscores, dots and hyphens"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="email">
              Email *
            </label>
            <input
              className={styles.input}
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="password">
              Password *
            </label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              minLength={6}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="weight">
                Weight (kg)
              </label>
              <input
                className={styles.input}
                id="weight"
                type="number"
                step="0.1"
                min="20"
                max="400"
                placeholder="e.g. 78.5"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="height">
                Height (cm)
              </label>
              <input
                className={styles.input}
                id="height"
                type="number"
                step="0.1"
                min="90"
                max="260"
                placeholder="e.g. 178"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="goal">
              Fitness Goal
            </label>
            <select
              className={styles.select}
              id="goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            >
              {FITNESS_GOALS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="preference">
              Dietary Preference
            </label>
            <select
              className={styles.select}
              id="preference"
              value={preference}
              onChange={(e) => setPreference(e.target.value)}
            >
              {DIETARY_PREFERENCES.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <button className={styles.button} type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "CREATE ACCOUNT"}
          </button>
        </form>

        <p className={styles.footerText}>
          Already have an account?{" "}
          <Link href="/login" className={styles.link}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
