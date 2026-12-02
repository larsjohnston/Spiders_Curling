import { seasonYear } from "./season";

const ORDINALS = ["1st", "2nd", "3rd"] as const;
/** The league runs three squares a season. */
export const SQUARES = [1, 2, 3] as const;

/** "2026/27 2nd Square" → 2, or null if the name doesn't follow that pattern. */
export function squareNumber(season: string): number | null {
  const i = ORDINALS.findIndex((o) => season.includes(o));
  return i >= 0 ? i + 1 : null;
}

/** The season name for square n in the same year as `season`: ("2026/27 2nd Square", 3) → "2026/27 3rd Square". */
export function squareName(season: string, n: number): string {
  return `${seasonYear(season)} ${ORDINALS[n - 1]} Square`;
}
