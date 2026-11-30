# GeoGuessr Field Notes

Advik's GeoGuessr notes and drills, as a static site with no build step.

- `index.html`: Field Notes. General clues with one world map (coverage, driving side, narrow it down), region and country clues, and a drill that quizzes you on your own clues.
- `atlas/`: Atlas Drill, a geography quiz on countries, flags, languages, groups and regions.
- `profile.js`: local profiles. Each profile keeps its own progress for both drills in the browser. Use Export and Import in the profile menu to move progress between devices.

## Two homes, one codebase

The same files also run as a Claude artifact. There, the page uses Claude's database: clues added through "Add to notes" are saved, and drill progress follows the Claude account. On any other host (Vercel, GitHub Pages, a local server) the page runs read-only from `clues.json` and `clues/`, and progress is saved per profile in the browser.

To refresh the hosted copy after adding clues in Claude, ask Claude to export the clues again and push to this repo.

## Deploy on Vercel

1. vercel.com → Add New → Project → import `Sycheor/geoguessr-field-notes`.
2. Framework preset: **Other**. Leave the build command empty and the output directory as the root.
3. Deploy. Every push to `main` redeploys.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from disk won't work, because the page loads its data files with `fetch`.
