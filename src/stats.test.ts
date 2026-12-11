import { expect, test } from "vitest";
import { colors, rounds } from "./data";
import {
  bucket,
  courseStats,
  cumulativeVsPar,
  nines,
  person,
  playerStats,
  strokes,
  vsPar,
  winners,
} from "./stats";

const byId = (id: string) => rounds.find((r) => r.id === id)!;

test("tie gives every tied player a win", () => {
  expect(winners(byId("2026-10-22_escape-from-planet-xylodon")).sort()).toEqual(
    ["10100101", "WALTER□HUBER□VR"],
  );
});

test("back 9 vs-par uses only played holes", () => {
  const r = byId("2026-10-22_escape-from-planet-xylodon");
  const row = r.players.find((p) => p.handle === "10100101")!;
  const back9Par = r.par.slice(9).reduce((a, b) => a + b, 0);
  expect(vsPar(r, row)).toBe(27 - back9Par);
});

test("handles merge by real name, case-distinct handles stay apart", () => {
  const stats = playerStats(rounds);
  const daniel = stats.find((p) => p.name === "Daniel")!;
  expect(daniel.handles).toEqual(["QuelTos"]);
  const played = (h: string) =>
    rounds.filter((r) => r.players.some((p) => p.handle === h)).length;
  expect(daniel.rounds).toBe(played("QuelTos"));
  expect(stats.find((p) => p.name === "QUELTOS")!.rounds).toBe(
    played("QUELTOS"),
  );
  expect(stats.reduce((s, p) => s + p.rounds, 0)).toBe(
    rounds.reduce((s, r) => s + r.players.length, 0),
  );
});

test("course record is lowest full-round total", () => {
  const tethys = courseStats(rounds).find((c) => c.slug === "tethys-station")!;
  expect(tethys.record).toMatchObject({ name: "Daniel", total: 50 });
});

test("bucket names follow Walkabout terms", () => {
  expect(bucket(1, 5)).toBe("ace");
  expect(bucket(2, 6)).toBe("condor");
  expect(bucket(2, 5)).toBe("albatross");
  expect(bucket(2, 4)).toBe("eagle");
  expect(bucket(4, 2)).toBe("double");
  expect(bucket(5, 2)).toBe("triple");
  expect(bucket(6, 2)).toBe("quadruple");
});

test("nines split played holes and subtotals add up to total", () => {
  for (const r of rounds) {
    const n = nines(r);
    expect(n.map((x) => x.label)).toEqual(
      r.mode === "Back 9"
        ? ["In"]
        : r.mode === "Front 9"
          ? ["Out"]
          : ["Out", "In"],
    );
    for (const p of r.players)
      expect(n.reduce((s, x) => s + strokes(p.scores, x.holes), 0)).toBe(
        p.total,
      );
  }
});

test("cumulative vs-par skips unplayed holes and ends at vs-par", () => {
  const r = byId("2026-10-22_escape-from-planet-xylodon");
  for (const p of r.players) {
    const c = cumulativeVsPar(r, p);
    expect(c.slice(0, 9).every((v) => v === null)).toBe(true);
    expect(c[17]).toBe(vsPar(r, p));
  }
});

test("every player has a color", () => {
  const missing = rounds
    .flatMap((r) => r.players.map((p) => person(p.handle)))
    .filter((n) => !colors[n]);
  expect([...new Set(missing)]).toEqual([]);
});
