import type { Game, Player } from "@/lib/types";
import { mvpAndJinx, playerRecords, plusMinus, recordText } from "@/lib/stats";
import Avatar from "@/components/Avatar";

const heading = "text-sm font-semibold uppercase tracking-wide text-muted";

/** Team record and plus/minus with each player on the ice, plus who's the MVP and who's the jinx. */
export default function LuckyCharms({ games, players, year }: { games: Game[]; players: Player[]; year: string }) {
  const rows = playerRecords(games, players);
  const { mvp, jinx } = mvpAndJinx(rows);
  if (!rows.some((r) => r.games > 0)) return null;

  return (
    <section className="space-y-2">
      <h2 className={heading}>MVP &amp; Jinx · {year} season</h2>
      {(mvp || jinx) && (
        <div className="grid grid-cols-2 gap-2">
          {mvp && (
            <div className="rounded-xl border-2 border-green-600 bg-green-600/10 p-3">
              <div className="flex items-center gap-2">
                <Avatar player={mvp.player} size="sm" />
                <span className="text-2xl">🏆</span>
              </div>
              <div className="mt-1 text-sm font-semibold">
                {mvp.player.name} is the MVP
              </div>
              <div className="text-xs text-muted">
                {recordText(mvp)} with him
                {mvp.scored > 0 && ` · ${plusMinus(mvp.diff)}`}
              </div>
            </div>
          )}
          {jinx && (
            <div className="rounded-xl border-2 border-stone-red bg-stone-red/10 p-3">
              <div className="flex items-center gap-2">
                <Avatar player={jinx.player} size="sm" />
                <span className="text-2xl">🪦</span>
              </div>
              <div className="mt-1 text-sm font-semibold">{jinx.player.name} is the jinx</div>
              <div className="text-xs text-muted">
                {recordText(jinx)} with him
                {jinx.scored > 0 && ` · ${plusMinus(jinx.diff)}`}. Just saying.
              </div>
            </div>
          )}
        </div>
      )}
      <table className="w-full overflow-hidden rounded-xl border border-line bg-card text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-line">
            <th className="py-2 pl-3 text-left font-medium">With him playing</th>
            <th className="w-14 font-medium">Record</th>
            <th className="w-10 font-medium">Win%</th>
            <th className="w-16 font-medium">For–Ag</th>
            <th className="w-12 pr-3 text-right font-medium">+/−</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((r) => (
            <tr key={r.player.id} className="border-b border-line last:border-0">
              <td className="py-1.5 pl-3">
                <span className="flex items-center gap-2">
                  <Avatar player={r.player} size="xs" />
                  {r.player.name}
                  {r === mvp && " 🏆"}
                  {r === jinx && " 🪦"}
                </span>
              </td>
              <td className="text-center">{r.games ? recordText(r) : "–"}</td>
              <td className="text-center text-muted">{r.games ? `${Math.round(r.pct * 100)}%` : "–"}</td>
              <td className="text-center text-muted">{r.scored ? `${r.pf}–${r.pa}` : "–"}</td>
              <td
                className={`pr-3 text-right font-semibold ${
                  r.scored && r.diff > 0 ? "text-green-600" : r.scored && r.diff < 0 ? "text-stone-red" : ""
                }`}
              >
                {r.scored ? plusMinus(r.diff) : "–"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-muted">Running total for the whole {year} season, every square. Team record and points for–against in games each guy
        actually played; +/− is points for minus against. Ties count as half a win. Points only count games with a score entered.</p>
    </section>
  );
}
