# Ryvex, my portfolio

**Live: https://faizalam70806.github.io/**

A static page: HTML, CSS, a little JavaScript, and a build script without packages. You need Node.js 24.

```bash
npm run dev
```

Then open http://localhost:4786. `npm run build` makes the finished page in `dist/` and stops if a link or a picture is missing. `SITE` in `build.mjs` is the address that link previews use.

`sh publish.sh` sends the last commit to GitHub, where `.github/workflows/pages.yml` builds and publishes it.

| Where | What |
| --- | --- |
| `src/projects.mjs` | names, numbers and links of the projects, each from its README |
| `src/index.html`, `src/style.css`, `src/main.js` | the page, its look and its motion |
| `src/more.mjs` | the other projects, the full list and the skills |
| `src/play.mjs` | the drawings to click, and the ready answers of the guide |
| `src/art.mjs` | the logo |
| `art/drawings.mjs` | the letters, drawings and pencils as flat shapes |
| `art/flat.mjs`, `art/pencil.py` | colour those shapes in like coloured pencil, and make the paper |
| `art/` | more scripts: they take the screenshots and check the page |

The page looks like my racing game [Grand Prix](https://github.com/faizalam70806/grand-prix-pencil-racing): coloured pencil on squared paper. All drawings are made for this page.

Luffy is a character from One Piece by Eiichiro Oda. This is a fan's personal page, not an official one. Pull his fist onto a poster to open it. The coins, the arm and the sounds are a few lines of plain JavaScript in `src/main.js`; a phone that can vibrate also buzzes.

To draw them again (Python with numpy, scipy and Pillow):

```bash
node art/flat.mjs /tmp/flat && python3 art/pencil.py /tmp/flat public/img
```

Fonts: Gabarito ([licence](public/fonts/LICENSE-Gabarito.txt)) and Patrick Hand ([licence](public/fonts/patrick-hand-OFL.txt)), both under the SIL Open Font License.
