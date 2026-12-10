"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import LevelBadge from "../components/LevelBadge";
import Navigation from "../components/Navigation";
import PlateVisual from "../components/PlateVisual";
import PerformanceChart from "../components/PerformanceChart";

import { api, errorMessage, getToken } from "../lib/api";
import { FIRST_LEVEL } from "../lib/levels";
import styles from "../styles/dashboard.module.css";

import {
  Plus,
  Flame,
  Trophy,
  Dumbbell,
  Target,
  TrendingUp,
} from "lucide-react";

interface WorkoutStats {
  total_sets: number;
  total_volume: number;
  weekly_active_days: number;
  weekly_consistency_percentage: number;
  exercise_breakdown: {
    exercise: string;
    volume: number;
  }[];
}

interface ScoreInfo {
  performance_score: number;
  level: string;
  sets_evaluated: number;
}

interface TrendPoint {
  date: string;
  score: number;
}

export default function Dashboard() {
  const router = useRouter();

  const [stats, setStats] =
    useState<WorkoutStats | null>(null);

  const [scoreInfo, setScoreInfo] =
    useState<ScoreInfo | null>(null);

  const [trends, setTrends] =
    useState<TrendPoint[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    async function loadDashboard() {
      try {
        const [statsData, scoreData, trendData] =
          await Promise.all([
            api<WorkoutStats>("/workouts/stats"),
            api<ScoreInfo>("/scores/current"),
            api<TrendPoint[]>("/scores/trends?days=7"),
          ]);

        setStats(statsData);
        setScoreInfo(scoreData);
        setTrends(trendData);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>

        <h2>Loading Deep Ignite...</h2>
      </div>
    );
  }

  return (
    <div className={styles.container}>

      <Navigation />

      <main className={styles.mainContent}>

        {error && (
          <div className={styles.errorBanner} role="alert">
            ⚠️ {error}
          </div>
        )}

        <section className={styles.heroSection}>

          <div className={styles.heroOverlay}>

            <div className={styles.heroBadge}>
              🔥 AI Powered Fitness Platform
            </div>

            <h1 className={styles.heroTitle}>
              WELCOME BACK
              <br />
              CHAMPION
            </h1>

            <p className={styles.heroText}>
              Train smarter, lift heavier,
              analyze every workout and let
              AI guide your transformation.
            </p>

            <Link
              href="/workouts"
              className={styles.heroButton}
            >
              <Plus size={20} />
              Start Workout
            </Link>

          </div>

        </section>

        <section className={styles.statsGrid}>{/* Performance Score */}
<div className={styles.statCard}>
  <div className={styles.cardIcon}>
    <Trophy size={28} />
  </div>

  <span className={styles.statLabel}>
    Performance Score
  </span>

  <span className={styles.statValue}>
    {scoreInfo?.performance_score ?? 0}
  </span>

  <span className={styles.statSubtitle}>
    <LevelBadge
      level={scoreInfo?.level ?? FIRST_LEVEL}
      className={`${styles.orangeText} ${styles.levelText}`}
    />{" "}
    Athlete
  </span>
</div>

{/* Total Sets */}
<div className={styles.statCard}>
  <div className={styles.cardIcon}>
    <Dumbbell size={28} />
  </div>

  <span className={styles.statLabel}>
    Total Sets
  </span>

  <span className={styles.statValue}>
    {stats?.total_sets ?? 0}
  </span>

  <span className={styles.statSubtitle}>
    Lifetime Workout Sets
  </span>
</div>

{/* Weekly Goal */}
<div className={styles.statCard}>
  <div className={styles.cardIcon}>
    <Target size={28} />
  </div>

  <span className={styles.statLabel}>
    Weekly Goal
  </span>

  <span className={styles.statValue}>
    {stats?.weekly_active_days ?? 0}/4
  </span>

  <span className={styles.statSubtitle}>
    Active Training Days
  </span>
</div>

{/* Total Volume */}
<div className={styles.statCard}>
  <div className={styles.cardIcon}>
    <TrendingUp size={28} />
  </div>

  <span className={styles.statLabel}>
    Total Volume
  </span>

  <span className={styles.statValue}>
    {Math.round(stats?.total_volume ?? 0)}
  </span>

  <span className={styles.statSubtitle}>
    KG Lifted
  </span>
</div>

</section>

<section className={styles.dashboardGrid}><div>

  <PlateVisual
    progress={
      stats?.weekly_consistency_percentage ?? 0
    }
    title="Weekly Consistency"
    subtitle="Progress toward your weekly training goal."
  />

  <div className={styles.motivationCard}>

    <div className={styles.motivationHeader}>
      <Flame size={24}/>
      Today&apos;s Motivation
    </div>

    <h3>
      Discipline Beats Motivation
    </h3>

    <p>
      Every workout compounds over time.
      Stay consistent and let Deep Ignite
      transform your progress into results.
    </p>

    <Link
      href="/workouts"
      className={styles.heroButton}
    >
      Log Workout
    </Link>

  </div>

</div><div>

  <PerformanceChart
    trendData={trends}
    volumeData={
      stats?.exercise_breakdown || []
    }
  />

  <div className={styles.bottomCards}>

    <div className={styles.infoCard}>

      <h3>🔥 Current Rank</h3>

      <h1>
        <LevelBadge
          level={scoreInfo?.level ?? FIRST_LEVEL}
          className={styles.levelText}
        />
      </h1>

      <p>
        Click your level to see all levels
        and the scores they need.
      </p>

    </div>

    <div className={styles.infoCard}>

      <h3>🏋 Workout Score</h3>

      <h1>
        {scoreInfo?.performance_score ?? 0}
      </h1>

      <p>
        Based on reps, weight relative to
        bodyweight and form in your last 10 sets.
      </p>

    </div>

  </div>

</div>

</section>

</main>

</div>

);
}
