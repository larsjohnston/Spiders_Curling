import { describe, expect, it } from "vitest";
import { mvpAndJinx, playerRecords, plusMinus, recordText } from "./stats";

const p = (id: string, sort_order: number) => ({ id, name: id, sort_order, active: true, photo_url: null });
const [lars, egg, mendy, tup] = [p("Lars", 1), p("Egg", 2), p("Mendy", 3), p("Tup", 4)];
const game = (players: (typeof lars)[], result: "W" | "L" | "T" | null, away: string[] = [], scored = false) => ({
  lineup: players.map((player) => ({ position: "skip" as const, player })),
  away,
  our_score: scored ? (result === "W" ? 7 : 3) : null,
  their_score: scored ? (result === "W" ? 3 : 7) : null,
  league_result: scored ? null : result,
});

describe("playerRecords", () => {
  const games = [
    game([lars, egg], "W"),
    game([lars, egg, mendy], "W", [], true),
    game([lars, mendy], "L"),
    game([lars, mendy, tup], "T"),
    game([egg, tup], null), // not played yet
    game([egg, tup], "L", ["Egg"]), // Egg was in the lineup but marked out
  ];
  const rows = playerRecords(games, [lars, egg, mendy, tup]);
  const by = (id: string) => rows.find((r) => r.player.id === id)!;

  it("counts only games each player actually played, with the league result when no score", () => {
    expect(recordText(by("Lars"))).toBe("2–1–1");
    expect(recordText(by("Egg"))).toBe("2–0");
    expect(recordText(by("Mendy"))).toBe("1–1–1");
    expect(recordText(by("Tup"))).toBe("0–1–1");
  });

  it("names the MVP and the jinx", () => {
    const { mvp, jinx } = mvpAndJinx(rows);
    expect(mvp?.player.id).toBe("Egg");
    expect(jinx?.player.id).toBe("Tup");
  });

  it("hands out no titles when everyone's record and plus/minus are the same", () => {
    expect(mvpAndJinx(playerRecords([game([lars, egg], "W")], [lars, egg]))).toEqual({ mvp: null, jinx: null });
  });

  it("adds the scores for and against only from games with a score entered", () => {
    // Only game 2 (7–3) has a score: Lars, Egg and Mendy were in it.
    expect([by("Lars").pf, by("Lars").pa, by("Lars").diff, by("Lars").scored]).toEqual([7, 3, 4, 1]);
    expect(by("Mendy").diff).toBe(4);
    expect(by("Tup").scored).toBe(0);
    expect(by("Tup").diff).toBe(0);
  });

  it("uses plus/minus to break a tie on record", () => {
    const g = [game([lars, egg], "W", [], true), { ...game([lars], "W", [], true), our_score: 10, their_score: 0 }];
    const r = playerRecords(g, [lars, egg]);
    expect(r[0].player.id).toBe("Lars"); // both 100%, Lars is +14 to Egg's +4
    expect(mvpAndJinx(r)).toMatchObject({ mvp: { player: { id: "Lars" } }, jinx: { player: { id: "Egg" } } });
  });
});

describe("plusMinus", () => {
  it("signs the number", () => {
    expect(plusMinus(7)).toBe("+7");
    expect(plusMinus(-3)).toBe("−3");
    expect(plusMinus(0)).toBe("0");
  });
});
