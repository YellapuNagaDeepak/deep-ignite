"use client";

import React, { useState } from "react";
import Link from "next/link";
import AuthCard from "../../components/AuthCard";
import PasswordInput from "../../components/PasswordInput";
import { api, clearToken, errorMessage } from "../../lib/api";
import styles from "../../styles/auth.module.css";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmation) {
      setError("The passwords don't match.");
      return;
    }

    // The emailed link is /reset-password#token=...
    const token =
      new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";

    setLoading(true);
    try {
      await api("/auth/reset-password", {
        method: "POST",
        json: { token, password },
      });
      clearToken(); // a reset ends every existing session
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard subtitle="Choose a new password">
      {error && <div className={styles.error} role="alert">{error}</div>}

      {done ? (
        <div className={styles.success} role="status">
          Your password has been changed. You can log in with it now.
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="password">New password</label>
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
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="confirmation">Repeat new password</label>
            <PasswordInput
              id="confirmation"
              autoComplete="new-password"
              placeholder="Type it again"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              required
            />
          </div>
          <button className={styles.button} type="submit" disabled={loading}>
            {loading ? "Saving..." : "Change password"}
          </button>
        </form>
      )}

      <p className={styles.footerText}>
        {!done && (
          <>
            <Link href="/forgot-password" className={styles.link}>Request a new link</Link>
            {" · "}
          </>
        )}
        <Link href="/login" className={styles.link}>{done ? "Log in" : "Back to login"}</Link>
      </p>
    </AuthCard>
  );
}
