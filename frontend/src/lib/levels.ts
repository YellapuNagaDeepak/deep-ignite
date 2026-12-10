export const FIRST_LEVEL = "Spark";

/** The level name with its icon, e.g. "🔥 Spark". */
export function levelLabel(level: string): string {
  return `${level === "Supernova" ? "💥" : "🔥"} ${level}`;
}
