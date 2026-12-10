"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "../../components/Navigation";
import { api, errorMessage, getToken } from "../../lib/api";
import pageStyles from "../../styles/workouts.module.css";
import styles from "../../styles/leaderboard.module.css";

interface LeaderboardEntry {
  rank: number;
  username: string;
  score: number;
  volume: number;
  is_demo: boolean;
  is_current_user: boolean;
}

const MEDALS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

export default function LeaderboardPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    const load = async () => {
      try {
        setEntries(await api<LeaderboardEntry[]>("/leaderboard"));
      } catch (err) {
        setError(errorMessage(err));
      }
    };
    load();
  }, [router]);

  return (
    <div className={pageStyles.container}>
      <Navigation />

      <main className={`${styles.mainContent} fade-in`}>
        <h1 className={pageStyles.pageTitle}>🏆 Leaderboard</h1>
        <p className={styles.subtitle}>
          Ranked by performance score: the average of each athlete&apos;s last
          10 sets.
        </p>

        {error ? (
          <div className={styles.notice} role="alert">⚠️ {error}</div>
        ) : !entries ? (
          <div className={styles.notice}>Loading leaderboard...</div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Athlete</th>
                  <th>Score</th>
                  <th>Volume</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr
                    key={entry.rank}
                    className={entry.is_current_user ? styles.currentUser : undefined}
                  >
                    <td className={styles.rank}>
                      {MEDALS[entry.rank] ?? `#${entry.rank}`}
                    </td>
                    <td className={styles.athlete}>
                      {entry.username}
                      {entry.is_current_user && <span className={styles.youBadge}>You</span>}
                      {entry.is_demo && <span className={styles.badge}>Demo</span>}
                    </td>
                    <td className={styles.score}>{entry.score}</td>
                    <td>{Math.round(entry.volume).toLocaleString("en-US")} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
