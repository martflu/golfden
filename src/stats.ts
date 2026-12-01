import { players, type PlayerRow, type Round } from "./data";

export const FEW_ROUNDS = 4;

export type Bucket =
  | "ace"
  | "condor"
  | "albatross"
  | "eagle"
  | "birdie"
  | "par"
  | "bogey"
  | "double"
  | "triple"
  | "quadruple";
export const BUCKETS: Bucket[] = [
  "ace",
  "condor",
  "albatross",
  "eagle",
  "birdie",
  "par",
  "bogey",
  "double",
  "triple",
  "quadruple",
];
export const BUCKET_LABEL: Record<Bucket, string> = {
  ace: "Ace",
  condor: "Condor",
  albatross: "Albatross",
  eagle: "Eagle",
  birdie: "Birdie",
  par: "Par",
  bogey: "Bogey",
  double: "Double Bogey",
  triple: "Triple Bogey",
  quadruple: "Quadruple Bogey",
};

export function person(handle: string): string {
  return players[handle] ?? handle;
}

export function bucket(score: number, par: number): Bucket {
  if (score === 1) return "ace";
  const d = score - par;
  if (d <= -4) return "condor";
  if (d === -3) return "albatross";
  if (d === -2) return "eagle";
  if (d === -1) return "birdie";
  if (d === 0) return "par";
  if (d === 1) return "bogey";
  if (d === 2) return "double";
  if (d === 3) return "triple";
  return "quadruple";
}

export function played(row: PlayerRow): number {
  return row.scores.filter((s) => s !== null).length;
}

export function vsPar(round: Round, row: PlayerRow): number {
  return row.scores.reduce<number>(
    (sum, s, i) => (s === null ? sum : sum + s - round.par[i]!),
    0,
  );
}

export function cumulativeVsPar(
  round: Round,
  row: PlayerRow,
): (number | null)[] {
  let sum = 0;
  return row.scores.map((s, i) =>
    s === null ? null : (sum += s - round.par[i]!),
  );
}

export function nines(round: Round): { label: string; holes: number[] }[] {
  const holes = round.par
    .map((_, i) => i)
    .filter((i) => round.players.some((p) => p.scores[i] != null));
  return [
    { label: "Out", holes: holes.filter((i) => i < 9) },
    { label: "In", holes: holes.filter((i) => i >= 9) },
  ].filter((n) => n.holes.length);
}

export function strokes(scores: (number | null)[], holes: number[]): number {
  return holes.reduce((s, i) => s + (scores[i] ?? 0), 0);
}

export function winners(round: Round): string[] {
  const best = Math.min(...round.players.map((p) => p.total));
  return round.players.filter((p) => p.total === best).map((p) => p.handle);
}

export interface HoleResult {
  round: Round;
  hole: number;
  score: number;
  par: number;
}

export interface RoundResult {
  round: Round;
  row: PlayerRow;
  vsPar: number;
  perHole: number;
  won: boolean;
}

export interface PlayerStats {
  name: string;
  handles: string[];
  rounds: number;
  wins: number;
  holes: number;
  vsPar: number;
  perHole: number;
  best: RoundResult;
  aces: number;
  birdiePct: number;
  buckets: Record<Bucket, number>;
  history: RoundResult[];
  holeResults: HoleResult[];
}

export function playerStats(rounds: Round[]): PlayerStats[] {
  const byName = new Map<
    string,
    { handles: Set<string>; history: RoundResult[]; holeResults: HoleResult[] }
  >();
  for (const round of rounds) {
    const won = winners(round);
    for (const row of round.players) {
      const name = person(row.handle);
      let p = byName.get(name);
      if (!p)
        byName.set(
          name,
          (p = { handles: new Set(), history: [], holeResults: [] }),
        );
      p.handles.add(row.handle);
      const v = vsPar(round, row);
      p.history.push({
        round,
        row,
        vsPar: v,
        perHole: v / played(row),
        won: won.includes(row.handle),
      });
      row.scores.forEach((score, i) => {
        if (score !== null)
          p.holeResults.push({ round, hole: i + 1, score, par: round.par[i]! });
      });
    }
  }
  return [...byName]
    .map(([name, p]) => {
      const buckets = Object.fromEntries(BUCKETS.map((b) => [b, 0])) as Record<
        Bucket,
        number
      >;
      for (const h of p.holeResults) buckets[bucket(h.score, h.par)]++;
      const holes = p.holeResults.length;
      const total = p.history.reduce((s, r) => s + r.vsPar, 0);
      return {
        name,
        handles: [...p.handles],
        rounds: p.history.length,
        wins: p.history.filter((r) => r.won).length,
        holes,
        vsPar: total,
        perHole: total / holes,
        best: p.history.reduce((a, b) => (b.perHole < a.perHole ? b : a)),
        aces: buckets.ace,
        birdiePct:
          (buckets.ace +
            buckets.condor +
            buckets.albatross +
            buckets.eagle +
            buckets.birdie) /
          holes,
        buckets,
        history: p.history,
        holeResults: p.holeResults,
      };
    })
    .sort((a, b) => a.perHole - b.perHole);
}

export interface HoleStat {
  hole: number;
  par: number;
  avg: number | null;
  avgVsPar: number | null;
}

export interface CourseStats {
  slug: string;
  name: string;
  rounds: Round[];
  par: number[];
  holes: HoleStat[];
  record: { name: string; total: number; vsPar: number; round: Round } | null;
}

export function courseStats(rounds: Round[]): CourseStats[] {
  const bySlug = new Map<string, Round[]>();
  for (const r of rounds)
    bySlug.set(r.slug, [...(bySlug.get(r.slug) ?? []), r]);
  return [...bySlug].map(([slug, rs]) => {
    const latest = rs[rs.length - 1]!;
    const holes = latest.par.map((par, i) => {
      const scores = rs.flatMap((r) =>
        r.players.map((p) => p.scores[i]).filter((s): s is number => s != null),
      );
      const avg = scores.length
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : null;
      return {
        hole: i + 1,
        par,
        avg,
        avgVsPar: avg === null ? null : avg - par,
      };
    });
    let record: CourseStats["record"] = null;
    for (const round of rs)
      for (const row of round.players)
        if (
          played(row) === round.par.length &&
          (!record || row.total < record.total)
        )
          record = {
            name: person(row.handle),
            total: row.total,
            vsPar: vsPar(round, row),
            round,
          };
    return {
      slug,
      name: latest.course,
      rounds: rs,
      par: latest.par,
      holes,
      record,
    };
  });
}

export function fmtVsPar(n: number, digits = 0): string {
  const s = Math.abs(n).toFixed(digits);
  if (Number(s) === 0) return "0";
  return (n < 0 ? "−" : "+") + s;
}

export function fmtDate(date: string): string {
  return new Date(date.slice(0, 10) + "T12:00:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function modeShort(mode: string | null): string {
  if (mode === "Back 9") return "B9";
  if (mode === "Front 9") return "F9";
  return "";
}
