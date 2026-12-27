// Renders the flat drawings: colours in one picture, outlines in another. Run: node art/flat.mjs <out folder>
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { toys, sheets, pencil, luffy, fist, loot, ship, sun, sea, planks, PENCILS, LETTERS } from './drawings.mjs';
const { openBrowser } = await import(`${homedir()}/Projects/project-videos/kit/browser.mjs`);
const out = process.argv[2]; await mkdir(out, { recursive: true });
const font = (await readFile('public/fonts/Gabarito.woff2')).toString('base64');
const jobs = [];
for (const [n, t] of Object.entries(toys)) for (const l of ['a', 'b']) jobs.push([`toy-${n}-${l}`, 128, 108, 3, `<g transform="translate(4 4)">${t[l]}</g>`, 2]);
for (const [n, s] of Object.entries(sheets)) jobs.push([`sheet-${n}`, 120, 80, 4, s, 1.6]);
for (const [n, c] of Object.entries(PENCILS)) jobs.push([`pencil-${n}`, 40, 190, 2, pencil(c), 2]);
for (const [n, d] of Object.entries(luffy)) jobs.push([`luffy-${n}`, 160, 126, 3, d, 2.2]);
for (const [n, [w, h, d]] of Object.entries(loot)) jobs.push([`loot-${n}`, w, h, n.startsWith('coin') ? 2.8 : 2.4, d, 2]);
jobs.push(['fist', 76, 64, 2.4, fist, 2.2], ['ship', 190, 190, 2.8, ship, 2], ['sun', 240, 122, 2.6, sun, 0], ['sea', 800, 120, 2, sea, 1.8], ['planks', 800, 74, 2, planks, 1.6]);
for (const [c, n, w] of LETTERS) jobs.push([`letter-${c}`, w, 80, 6, `<text x="${w / 2}" y="75" text-anchor="middle" font-family="G" font-weight="900" font-size="100" fill="${PENCILS[n]}">${c}</text>`, 2.2]);
const browser = await openBrowser(`${out}/profile`);
try {
  const p = await browser.newPage();
  await p.send('Page.enable'); await p.send('Runtime.enable');
  await p.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await p.evaluate(`(async () => { const f = new FontFace('G', 'url(data:font/woff2;base64,${font})', { weight: '400 900' }); document.fonts.add(await f.load()); document.documentElement.style.background = 'transparent'; return 1; })()`);
  const info = {};
  for (const [name, w, h, k, body, line] of jobs) {
    const W = Math.round(w * k), H = Math.round(h * k);
    await p.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    for (const pass of ['fill', 'line']) {
      // An outline lies behind the white, so the parts of a letter do not cross.
      const css = pass === 'fill' ? '*:not(.c){stroke:none} .c{fill:none;stroke-linecap:round;stroke-linejoin:round} .w{display:none}' : `text{paint-order:stroke} *{stroke:#000;stroke-width:${line};stroke-linejoin:round;stroke-linecap:round} [fill]{fill:#fff} .c{display:none} .w{fill:none}`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${W}" height="${H}" style="display:block"><style>${css}</style>${body}</svg>`;
      await p.evaluate(`document.body.style.margin = 0, document.body.innerHTML = ${JSON.stringify(svg)}, 1`);
      await writeFile(`${out}/${name}-${pass}.png`, Buffer.from((await p.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    }
    info[name] = [W, H, line];
  }
  await writeFile(`${out}/info.json`, JSON.stringify(info));
  console.log(jobs.length, 'drawings');
} finally { await browser.close(); }
