import { effectiveResult, type Game, type Player } from "./types";

export type CharmRow = {
  player: Player;
  wins: number;
  losses: number;
  ties: number;
  games: number;
  pct: number;
  /** Points we scored / allowed in his games. Only games with an entered score count here. */
  pf: number;
  pa: number;
  /** Plus/minus: pf − pa. */
  diff: number;
  /** Games that had a score entered (the league sheet alone has no scores). */
  scored: number;
};

/**
 * The team's record in games each player actually played (in the lineup, not marked out), using the
 * entered score or else the league's result. Ties count as half a win. Plus/minus adds up the scores
 * for and against in those games. Best first, with plus/minus breaking ties on record.
 */
export function playerRecords(
  games: Pick<Game, "lineup" | "away" | "our_score" | "their_score" | "league_result">[],
  players: Player[],
): CharmRow[] {
  return players
    .map((player) => {
      const row: CharmRow = { player, wins: 0, losses: 0, ties: 0, games: 0, pct: 0, pf: 0, pa: 0, diff: 0, scored: 0 };
      for (const g of games) {
        const r = effectiveResult(g);
        if (!r || g.away.includes(player.id) || !g.lineup.some((s) => s.player.id === player.id)) continue;
        row.games++;
        if (r === "W") row.wins++;
        else if (r === "L") row.losses++;
        else row.ties++;
        if (g.our_score != null && g.their_score != null) {
          row.pf += g.our_score;
          row.pa += g.their_score;
          row.scored++;
        }
      }
      row.pct = row.games ? (row.wins + row.ties / 2) / row.games : 0;
      row.diff = row.pf - row.pa;
      return row;
    })
    .sort((a, b) => b.pct - a.pct || b.diff - a.diff || b.games - a.games || a.player.sort_order - b.player.sort_order);
}

/** MVP and Jinx: best and worst among players who've played (record first, then plus/minus). */
export function mvpAndJinx(rows: CharmRow[]): { mvp: CharmRow | null; jinx: CharmRow | null } {
  const played = rows.filter((r) => r.games > 0);
  if (played.length < 2) return { mvp: null, jinx: null };
  const first = played[0];
  const last = played[played.length - 1];
  // Nobody gets a title until the numbers actually differ.
  if (first.pct === last.pct && first.diff === last.diff) return { mvp: null, jinx: null };
  return { mvp: first, jinx: last };
}

export function recordText(r: Pick<CharmRow, "wins" | "losses" | "ties">): string {
  return `${r.wins}–${r.losses}${r.ties ? `–${r.ties}` : ""}`;
}

/** "+12", "−5" (a real minus sign) or "0". */
export function plusMinus(n: number): string {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0";
}
