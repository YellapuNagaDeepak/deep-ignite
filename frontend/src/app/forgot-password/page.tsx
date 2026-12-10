"use client";

import React, { useState } from "react";
import Link from "next/link";
import AuthCard from "../../components/AuthCard";
import { api, errorMessage } from "../../lib/api";
import styles from "../../styles/auth.module.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await api<{ message: string }>("/auth/forgot-password", {
        method: "POST",
        json: { email: email.trim() },
      });
      setMessage(data.message);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard subtitle="Enter your account email and we'll send you a reset link">
      {error && <div className={styles.error} role="alert">{error}</div>}

      {message ? (
        <div className={styles.success} role="status">
          {message} Check your spam folder too. The link expires in 30 minutes.
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="email">Email</label>
            <input
              className={styles.input}
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button className={styles.button} type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}

      <p className={styles.footerText}>
        <Link href="/login" className={styles.link}>Back to login</Link>
      </p>
    </AuthCard>
  );
}
