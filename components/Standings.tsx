import Link from "next/link";
import type { LeagueSnapshot } from "@/lib/data";
import type { LeagueConfig } from "@/lib/config";

const heading = "text-sm font-semibold uppercase tracking-wide text-muted";

export default function Standings({ league, config, href }: { league: LeagueSnapshot; config: LeagueConfig; href?: string }) {
  const display = (team: string) => (team === config.team ? "Spiders" : team);
  return (
    <section className="space-y-2">
      <div className="flex items-end justify-between">
        <h2 className={heading}>Division {config.division} standings</h2>
        {href && (
          <Link href={href} className="text-xs font-medium text-stone-blue">
            League ›
          </Link>
        )}
      </div>
      <table className="w-full overflow-hidden rounded-xl border border-line bg-card text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-line">
            <th className="py-2 pl-4 text-left font-medium">Team</th>
            <th className="w-9 font-medium">W</th>
            <th className="w-9 font-medium">L</th>
            <th className="w-9 font-medium">T</th>
            <th className="w-12 pr-4 text-right font-medium">Pts</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {league.standings.map((t, i) => (
            <tr
              key={t.team}
              className={`border-b border-line last:border-0 ${t.team === config.team ? "bg-stone-blue/10 font-semibold" : ""}`}
            >
              <td className="py-2 pl-4">
                <span className="mr-2 inline-block w-4 text-muted">{i + 1}</span>
                {display(t.team)}
              </td>
              <td className="text-center">{t.wins}</td>
              <td className="text-center">{t.losses}</td>
              <td className="text-center">{t.ties}</td>
              <td className="pr-4 text-right">{t.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-muted">Win 10 · Tie 6 · Loss 2 pts</p>
    </section>
  );
}
