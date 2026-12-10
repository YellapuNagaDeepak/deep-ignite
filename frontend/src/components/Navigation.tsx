"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Dumbbell,
  Utensils,
  Trophy,
  User,
  LogOut,
  Flame,
} from "lucide-react";

import { api, clearToken, getToken, type UserProfile } from "../lib/api";
import { FIRST_LEVEL } from "../lib/levels";
import LevelBadge from "./LevelBadge";
import styles from "../styles/navigation.module.css";

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [level, setLevel] = useState(FIRST_LEVEL);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    const loadUser = async () => {
      try {
        const [profileData, score] = await Promise.all([
          api<UserProfile>("/auth/me"),
          api<{ level: string }>("/scores/current"),
        ]);
        setProfile(profileData);
        setLevel(score.level);
      } catch (err) {
        // The page itself reports the error; the menu stays usable
        console.error(err);
      }
    };

    loadUser();
  }, [router]);

  const logout = () => {
    clearToken();
    router.push("/login");
  };

  return (
    <aside className={styles.sidebar}>
      <div>
        <div className={styles.logoArea}>
          <div className={styles.logoCircle}>
            <Flame size={28} />
          </div>

          <div>
            <h1 className={styles.logo}>
              DEEP
              <span> IGNITE</span>
            </h1>

            <p className={styles.tagline}>
              AI Fitness Platform
            </p>
          </div>
        </div>

        <div className={styles.menuTitle}>
          MENU
        </div>

        <nav className={styles.menu}>
          <Link
            href="/"
            className={`${styles.item} ${
              pathname === "/" ? styles.active : ""
            }`}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </Link>

          <Link
            href="/workouts"
            className={`${styles.item} ${
              pathname === "/workouts"
                ? styles.active
                : ""
            }`}
          >
            <Dumbbell size={20} />
            Workouts
          </Link>

          <Link
            href="/dietician"
            className={`${styles.item} ${
              pathname === "/dietician"
                ? styles.active
                : ""
            }`}
          >
            <Utensils size={20} />
            AI Dietician
          </Link>

          <Link
            href="/leaderboard"
            className={`${styles.item} ${
              pathname === "/leaderboard"
                ? styles.active
                : ""
            }`}
          >
            <Trophy size={20} />
            Leaderboard
          </Link>
        </nav>
      </div>

      <div className={styles.bottom}>
        <div className={styles.profileCard}>
          {/* Covers the whole card; the level badge sits above it */}
          <Link
            href="/profile"
            className={styles.profileLink}
            title="Edit profile"
            aria-label="Edit profile"
          />
          <div className={styles.avatar}>
            <User size={22} />
          </div>

          <div>
            <div className={styles.username}>
              {profile?.username ?? "Profile"}
            </div>

            <LevelBadge level={level} className={styles.level} />
          </div>
        </div>

        <button
          className={styles.logout}
          onClick={logout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
