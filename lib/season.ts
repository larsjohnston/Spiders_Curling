/** The year part of a square's name: "2026/27 2nd Square" → "2026/27". Squares share their year's totals. */
export function seasonYear(season: string): string {
  return season.split(/\s+/)[0];
}
