import React from "react";
import { Dumbbell } from "lucide-react";
import styles from "../styles/auth.module.css";

export default function AuthCard({
  subtitle,
  children,
}: {
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.card}>
        <div className={styles.logoTitle}>
          <Dumbbell className={styles.logoIcon} size={36} />
          <span className="display-font">
            DEEP <span className={styles.orangeText}>IGNITE</span>
          </span>
        </div>
        <p className={styles.subtitle}>{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
