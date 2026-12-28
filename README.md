# Ryvex · Faiz Alam

[Visit the portfolio](https://faizalam70806.github.io/)

![Faiz Alam and the project bounty board](public/voyage-preview.jpg)

Pick a wanted poster, drag the fist onto it, or tap the captain for a surprise live demo. All eight posters are regular links with keyboard support. Reduced motion skips the attack. The full index includes source links for all 14 projects.

The original coloured-pencil sketchbook lives below Skills. Pull the letters, draw with six pencils and rearrange the small illustrations. Erase clears the drawing. Tidy up restores the illustrations.

## Run locally

Use Node.js 24. No dependency install is needed.

```sh
npm run dev
```

Open http://localhost:4786. Run `npm run build` to produce `dist/`. The build checks internal references, duplicate IDs, image descriptions and the one-to-one match between demos and posters. GitHub Actions builds and publishes main using the existing Pages workflow.

## Edit the portfolio

| File | Contents |
| --- | --- |
| `src/more.mjs` | Project index, demo URLs, skills and case studies |
| `src/projects.mjs` | Poster order and XFORGE++ walkthrough |
| `public/img/bounty-*.webp` | Poster art, keyed by the preview IDs in more.mjs |
| `src/index.html`, `src/style.css`, `src/main.js` | Page structure, responsive styling and interactions |
| `src/play.mjs`, `src/art.mjs` | Sketchbook facts, guide answers and logo |
| `art/drawings.mjs`, `art/flat.mjs`, `art/pencil.py` | Original pencil artwork pipeline |

## Credits

Luffy and One Piece are by Eiichiro Oda. This is an unofficial fan portfolio. The manga illustration adapts the original pencil mascot. AI tools helped produce the artwork and code.

Fonts are served locally under the SIL Open Font License. [Gabarito](public/fonts/LICENSE-Gabarito.txt), [Patrick Hand](public/fonts/patrick-hand-OFL.txt), [Bangers](public/fonts/bangers-OFL.txt) and [Rye](public/fonts/rye-OFL.txt).
