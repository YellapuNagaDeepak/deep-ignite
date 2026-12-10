import Image from "next/image";
import { EXERCISES, MUSCLE_GROUPS, type MuscleGroup } from "../lib/exercises";
import styles from "../styles/exerciseLibrary.module.css";

interface ExerciseLibraryProps {
  group: MuscleGroup;
  selected: string;
  onGroupChange: (group: MuscleGroup) => void;
  onSelect: (name: string) => void;
}

export default function ExerciseLibrary({ group, selected, onGroupChange, onSelect }: ExerciseLibraryProps) {
  return (
    <section className={styles.library} aria-labelledby="library-title">
      <div>
        <h2 className={styles.title} id="library-title">What should I train?</h2>
        <p className={styles.intro}>Pick a muscle, watch how each exercise is done, then choose one to log.</p>
      </div>

      <div className={styles.groups} role="group" aria-label="Muscle group">
        {MUSCLE_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            className={styles.groupButton}
            aria-pressed={g === group}
            onClick={() => onGroupChange(g)}
          >
            {g}
          </button>
        ))}
      </div>

      <ul className={styles.grid}>
        {EXERCISES.filter((e) => e.group === group).map((e) => {
          const isSelected = e.name === selected;
          return (
            <li key={e.name} className={isSelected ? `${styles.card} ${styles.selectedCard}` : styles.card}>
              {/* Two photos, start and end position, that swap to show the movement */}
              <div className={styles.demo}>
                <Image
                  src={`/exercises/${e.image}-0.webp`}
                  alt={`How to do ${e.name}`}
                  width={600}
                  height={400}
                  unoptimized
                />
                <Image
                  className={styles.endPosition}
                  src={`/exercises/${e.image}-1.webp`}
                  alt=""
                  width={600}
                  height={400}
                  unoptimized
                />
              </div>
              <div className={styles.body}>
                <h3 className={styles.name}>{e.name}</h3>
                <p className={styles.target}>{e.target}</p>
                <p className={styles.equipment}>{e.equipment}</p>
                <details className={styles.howTo}>
                  <summary>How to do it</summary>
                  <ol>
                    {e.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </details>
                <button
                  type="button"
                  className={styles.selectButton}
                  aria-pressed={isSelected}
                  aria-label={`Log ${e.name}`}
                  onClick={() => onSelect(e.name)}
                >
                  {isSelected ? "Selected" : "Log this"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
