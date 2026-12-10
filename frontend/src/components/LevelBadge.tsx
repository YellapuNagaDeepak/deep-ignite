"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { api, errorMessage } from "../lib/api";
import { levelLabel } from "../lib/levels";
import styles from "../styles/levelBadge.module.css";

interface ScoreInfo {
  performance_score: number;
  level: string;
  /** Lowest level first */
  levels: { name: string; min_score: number }[];
}

function LevelsDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<ScoreInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();

    // Loaded on opening, so sets logged a moment ago are counted
    const load = async () => {
      try {
        setInfo(await api<ScoreInfo>("/scores/current"));
      } catch (err) {
        setError(errorMessage(err));
      }
    };
    load();
  }, []);

  const nextLevel = info?.levels.find((l) => l.min_score > info.performance_score);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="levels-title"
      onClose={onClose}
      onClick={(e) => {
        // The content fills the dialog, so this is a click on the backdrop
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className={styles.content}>
        <div className={styles.header}>
          <h2 id="levels-title">Levels</h2>
          <button
            type="button"
            className={styles.close}
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} />
          </button>
        </div>

        {error && <p role="alert">{error}</p>}
        {!info && !error && <p>Loading your score...</p>}

        {info && (
          <>
            <p>
              Your score is <strong className={styles.score}>{info.performance_score}</strong>.{" "}
              {nextLevel
                ? `${(nextLevel.min_score - info.performance_score).toFixed(1)} more to reach ${nextLevel.name}.`
                : "You have reached the top level!"}
            </p>

            <ol className={styles.levels}>
              {info.levels.map((l, i) => {
                const next = info.levels[i + 1];
                const isCurrent = l.name === info.level;
                return (
                  <li
                    key={l.name}
                    className={isCurrent ? `${styles.row} ${styles.current}` : styles.row}
                    aria-current={isCurrent || undefined}
                  >
                    <span className={styles.name}>{levelLabel(l.name)}</span>
                    {isCurrent && <span className={styles.you}>You</span>}
                    <span className={styles.range}>
                      {i === 0
                        ? `Below ${next.min_score}`
                        : next
                          ? `${l.min_score} to ${(next.min_score - 0.1).toFixed(1)}`
                          : `${l.min_score}+`}
                    </span>
                  </li>
                );
              })}
            </ol>

            <p className={styles.note}>
              Your score is the average of your last 10 sets. Lift more weight for your
              bodyweight, do more reps and keep good form to raise it.
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}

/** The user's level. Clicking it shows every level and the score it needs. */
export default function LevelBadge({ level, className }: { level: string; className: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={`${styles.badge} ${className}`}
        title="See all levels"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {levelLabel(level)}
      </button>
      {open && createPortal(<LevelsDialog onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
