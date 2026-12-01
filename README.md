# Golfden

```
   ___   ___   _     ___   ___   ___   _  _
  / __| / _ \ | |   | __| |   \ | __| | \| |
 | (_ || (_) || |__ | _|  | |) || _|  | .` |
  \___| \___/ |____||_|   |___/ |___| |_|\_|

                    .  '  .  '  .                    |>>>>>>
              .  '                 '  .              |  18 >
          .                               .          |>>>>>>
      o_/                                    .       |
     /|                                         .    |
     / \                                         o   |
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\_/~~~~~
        W A L K A B O U T   ·   T H U R S D A Y S
```

Score tracker for our Thursday Walkabout Mini Golf rounds. Scorecard screenshots are transcribed into JSON, and a small Vue SPA turns them into stats.

## Layout

- `score/` – scorecard screenshots
- `rounds/` – one JSON file per round (`<YYYY-MM-DD>_<course-slug>.json`)
- `players.json` – maps in-game handles to real names
- `src/` – Vue 3 + TypeScript stats app

## Usage

```sh
pnpm install
pnpm dev      # local dev server
pnpm build    # single-file build in dist/index.html
pnpm test
```

Pushes to `main` deploy to GitHub Pages.
