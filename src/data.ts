import playersJson from "../players.json";
import colorsJson from "../colors.json";

export interface PlayerRow {
  handle: string;
  scores: (number | null)[];
  total: number;
}

export interface RoundFile {
  image: string;
  date: string;
  date_source: string | null;
  course: string;
  mode: string | null;
  room: string | null;
  version: string | null;
  modifiers: string[] | null;
  details: string[] | null;
  par: number[];
  players: PlayerRow[];
}

export interface Round extends RoundFile {
  id: string;
  slug: string;
}

export const players: Record<string, string | null> = playersJson;
export const colors: Record<string, string> = colorsJson;

export function toRounds(files: Record<string, RoundFile>): Round[] {
  return Object.entries(files)
    .map(([path, r]) => {
      const id = path
        .split("/")
        .pop()!
        .replace(/\.json$/, "");
      return { ...r, id, slug: id.slice(id.indexOf("_") + 1) };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

export const rounds = toRounds(
  import.meta.glob<RoundFile>("../rounds/*.json", {
    eager: true,
    import: "default",
  }),
);
