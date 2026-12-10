"use client";

import React from "react";
import styles from "../styles/PlateVisual.module.css";

interface PlateVisualProps {
  progress: number; // 0 to 100
  title?: string;
  subtitle?: string;
}

interface PlateConfig {
  weight: string;
  width: number;
  height: number;
  color: string;
}

export default function PlateVisual({ progress, title = "Consistency Progress", subtitle }: PlateVisualProps) {
  // Determine which plates to load based on progress percentage
  // We want to scale plates from empty bar up to a fully loaded bar (25kg, 20kg, 15kg, 10kg, 5kg)
  const getPlates = (pct: number): PlateConfig[] => {
    if (pct <= 0) return [];
    if (pct < 15) return [{ weight: "5kg", width: 6, height: 48, color: "#9CA3AF" }]; // 1x 5kg
    if (pct < 30) return [{ weight: "10kg", width: 8, height: 58, color: "#10B981" }]; // 1x 10kg
    if (pct < 45) return [{ weight: "15kg", width: 10, height: 68, color: "var(--chalk-yellow)" }]; // 1x 15kg (Chalk Yellow)
    if (pct < 60) return [{ weight: "20kg", width: 12, height: 78, color: "#3B82F6" }]; // 1x 20kg
    if (pct < 75) return [
      { weight: "20kg", width: 12, height: 78, color: "#3B82F6" },
      { weight: "10kg", width: 8, height: 58, color: "#10B981" }
    ]; // 20kg + 10kg
    if (pct < 90) return [
      { weight: "25kg", width: 13, height: 88, color: "var(--iron-orange)" }, // 25kg (Iron Orange)
      { weight: "15kg", width: 10, height: 68, color: "var(--chalk-yellow)" }
    ]; // 25kg + 15kg
    
    // 100% or more: fully loaded beast bar!
    return [
      { weight: "25kg", width: 13, height: 88, color: "var(--iron-orange)" },
      { weight: "20kg", width: 12, height: 78, color: "#3B82F6" },
      { weight: "15kg", width: 10, height: 68, color: "var(--chalk-yellow)" }
    ]; // 25kg + 20kg + 15kg
  };

  const plates = getPlates(progress);

  // Calculate total virtual weight loaded on a standard 20kg barbell
  const calculateVirtualWeight = () => {
    let sideWeight = 0;
    plates.forEach(p => {
      sideWeight += parseFloat(p.weight.replace("kg", ""));
    });
    return 20 + sideWeight * 2;
  };

  const virtualWeight = calculateVirtualWeight();

  return (
    <div className={styles.container}>
      <div className={styles.titleContainer}>
        <h3 className={styles.title}>{title}</h3>
        <span className={styles.percentage + " mono-font"}>{Math.round(progress)}%</span>
      </div>

      <div className={styles.svgWrapper}>
        <svg viewBox="0 0 500 120" className={styles.barbell}>
          {/* Main shaft (grip area) */}
          <rect x="110" y="56" width="280" height="8" rx="2" className={styles.shaft} />
          {/* Grip knurling details */}
          <rect x="130" y="56" width="60" height="8" className={styles.knurling} fillOpacity="0.4" />
          <rect x="200" y="56" width="10" height="8" className={styles.knurling} fillOpacity="0.2" />
          <rect x="220" y="56" width="60" height="8" className={styles.knurling} fillOpacity="0.4" />
          <rect x="310" y="56" width="60" height="8" className={styles.knurling} fillOpacity="0.4" />
          
          {/* Sleeves (left and right collars where plates slide on) */}
          <rect x="15" y="54" width="87" height="12" rx="1" className={styles.sleeve} />
          <rect x="398" y="54" width="87" height="12" rx="1" className={styles.sleeve} />
          
          {/* Inner collars (stops plates sliding onto shaft) */}
          <rect x="102" y="38" width="8" height="44" rx="2" className={styles.collar} />
          <rect x="390" y="38" width="8" height="44" rx="2" className={styles.collar} />

          {/* Left sleeve plates (X builds to the left starting from 102) */}
          {(() => {
            let currentX = 102;
            return plates.map((plate, index) => {
              const xPos = currentX - plate.width;
              currentX -= (plate.width + 2); // 2px gap between plates
              return (
                <rect
                  key={`left-${index}`}
                  x={xPos}
                  y={60 - plate.height / 2}
                  width={plate.width}
                  height={plate.height}
                  rx="3"
                  fill={plate.color}
                  className={styles.plate}
                >
                  <title>{`${plate.weight} Plate`}</title>
                </rect>
              );
            });
          })()}

          {/* Right sleeve plates (X builds to the right starting from 398) */}
          {(() => {
            let currentX = 398;
            return plates.map((plate, index) => {
              const xPos = currentX;
              currentX += (plate.width + 2);
              return (
                <rect
                  key={`right-${index}`}
                  x={xPos}
                  y={60 - plate.height / 2}
                  width={plate.width}
                  height={plate.height}
                  rx="3"
                  fill={plate.color}
                  className={styles.plate}
                >
                  <title>{`${plate.weight} Plate`}</title>
                </rect>
              );
            });
          })()}

          {/* Sleeve collars (outer lock clamps) if plates are loaded */}
          {plates.length > 0 && (
            <>
              {/* Left collar */}
              <rect x={102 - plates.reduce((acc, p) => acc + p.width + 2, 0)} y="50" width="4" height="20" rx="1" fill="#4B5563" />
              {/* Right collar */}
              <rect x={398 + plates.reduce((acc, p) => acc + p.width + 2, 0) - 2} y="50" width="4" height="20" rx="1" fill="#4B5563" />
            </>
          )}
        </svg>
      </div>

      <div className={styles.label}>
        {subtitle || (
          <>
            Virtual loaded barbell: <span className={styles.statsText + " mono-font"}>{virtualWeight} kg</span>
          </>
        )}
      </div>
    </div>
  );
}
