# Pitching 101

The complete beginner's guide to MLB pitching. A single-page interactive site covering pitch types, movement, strategy, and the legends who mastered the craft.

## Sections

- **Basics** -- How an at-bat works, balls, strikes, counts, and the fundamental rules
- **Cheat Sheet** -- Quick-reference card for common pitch types at a glance
- **Pitch Arsenal** -- Deep dive into 10 pitch types (four-seam, slider, curveball, changeup, etc.) with animated trajectory diagrams, velocity/break stats, and usage context
- **Pitcher Types** -- Comparison of power pitchers vs. finesse pitchers
- **Strategy** -- Count matrix showing pitcher/batter advantage, interactive strike zone heat maps with per-pitch MLB usage stats
- **Compare** -- Overlay two pitches, switch between side and overhead views, and replay in slow motion
- **Legends** -- Profiles of all-time great pitchers
- **Glossary** -- Searchable glossary with inline tooltip support

## Tech

Static single-page site. No frameworks, no build step.

- `public/index.html` -- all content
- `public/styles.css` -- dark theme using CSS custom properties
- `public/scripts.js` -- interactivity (tooltips, pitch comparisons, animated SVG trajectories, strike zone heat maps)

## Deploy

Hosted on Cloudflare Workers. Deploys automatically on push to `main`.

## Run locally

Open `public/index.html` in a browser.

## Check the diagrams

Install the locked Playwright dependency with `npm ci`. Start the site from the repository root with `python3 -m http.server 3000 --bind 127.0.0.1 --directory public`. In a second terminal, run `CHROMIUM_PATH=/usr/bin/chromium node tests/diagrams.cjs`. Omit `CHROMIUM_PATH` to use Playwright's bundled Chromium after running `npx playwright install chromium`.

The check covers the pitch cards, both viewing angles for every pair, playback controls, glossary search and heat map at phone and desktop widths. The trajectories are teaching illustrations with exaggerated movement. The speed examples come from the pitch data in `public/scripts.js`.

The Latin font files in `public/fonts` come from Fontsource. Each family's SIL Open Font License is included alongside the files.
