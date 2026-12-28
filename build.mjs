// Puts the page together in dist/ and stops if something in it is missing. No packages needed.
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { posters, xforge } from './src/projects.mjs';
import { studio, process as steps, pair, all, skills, peek, coins } from './src/more.mjs';
import { toys, answers } from './src/play.mjs';
import { mark, icon } from './src/art.mjs';
import { LETTERS, PENCILS, toys as drawn } from './art/drawings.mjs';

// Where the page will live. Link previews need the whole address of their picture.
const SITE = 'https://faizalam70806.github.io/';

const root = import.meta.dirname, dist = join(root, 'dist');
const safe = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

const word = LETTERS.map(([c, , w], i) => `<span class="colour" style="--w:${w};--i:${i}"><img class="letter" src="img/letter-${c}.webp" width="${w * 6}" height="480" alt="" draggable="false" fetchpriority="high"></span>`).join('');
const pencils = Object.keys(PENCILS).map((c) => `<li><button type="button" class="pencil" data-colour="${PENCILS[c]}" aria-pressed="false" aria-label="${c[0].toUpperCase() + c.slice(1)} pencil"><img src="img/pencil-${c}.webp" width="80" height="380" alt="" draggable="false"></button></li>`).join('');
const demos = all.flatMap(group => group.rows).filter(project => project.live);
const sheets = posters.map(art => demos.find(p => peek[p.name] === art));
if (sheets.includes(undefined) || new Set(sheets).size !== demos.length || sheets.length !== demos.length)
  throw new Error('Each live project must have one poster');
const sheet = (p, i) => `
      <li style="--tilt:${[-2,1.5,-1.5,2][i % 4]}deg;--i:${i % 4}">
        <a class="sheet" href="${safe(p.live)}" draggable="false" aria-label="Launch ${safe(p.name)} live demo">
          <span class="wanted">Wanted</span>
          <img src="img/bounty-${peek[p.name]}.webp" width="480" height="320" alt="" draggable="false">
          <span class="name">${safe(p.name)}</span>
          <span class="demo">Live demo ↗</span>
        </a>
      </li>`;
const tab = (s, i) => `
      <button type="button" role="tab" id="tab-${s.id}" aria-controls="panel-${s.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><span class="t">${safe(s.title)}</span><span class="d"><span>${safe(s.text)}</span></span></button>`;
const panel = (s, i) => `
    <div role="tabpanel" id="panel-${s.id}" aria-labelledby="tab-${s.id}"${i ? '' : ' class="on"'}><picture><source media="(max-width: 760px)" srcset="img/xforge-${s.id}-s.webp" width="1050" height="1050"><img src="img/xforge-${s.id}.webp" width="1920" height="1140" alt="${safe(s.alt)}" loading="lazy" decoding="async"></picture></div>`;

const picture = (p) => `<img src="img/${p.img}.webp" width="${p.size[0]}" height="${p.size[1]}" alt="${safe(p.alt)}" loading="lazy" decoding="async">`;
const step = (p) => `
    <li id="${p.id}">
      <div class="step-text">
        <p class="moment">${safe(p.moment)}</p>
        <h3>${safe(p.name)}</h3>
        <p>${safe(p.text)}</p>
        <p class="result">${safe(p.result)}</p>
        <p class="built">Built with ${safe(p.built)}. <a href="https://github.com/faizalam70806/${p.repo}">See the code<span class="sr"> of ${safe(p.name)}</span></a></p>
      </div>
      <div class="shot">${picture(p)}</div>${p.next ? `
      <p class="next${p.next.startsWith('Not') ? ' open' : ''}">${safe(p.next)}</p>` : ''}
    </li>`;
const two = (p) => `
    <article id="${p.id}">
      ${p.live ? `<a href="${p.live}" class="shot">${picture(p)}</a>` : `<div class="shot">${picture(p)}</div>`}
      <h3>${safe(p.name)}</h3>
      <p>${safe(p.text)}</p>
      <p class="result">${safe(p.result)}</p>
      <p class="built">Built with ${safe(p.built)}. ${p.live ? `<a href="${p.live}">Open it<span class="sr">: ${safe(p.name)}</span></a> ` : ''}<a href="${p.code}">See the code<span class="sr"> of ${safe(p.name)}</span></a></p>
    </article>`;
const line = (r) => `
        <tr data-peek="img/peek-${peek[r.name]}.webp"><th scope="row">${safe(r.name)}</th><td class="does">${safe(r.what)}</td><td class="with">${safe(r.built)}</td><td class="links">${r.live ? `<a class="live" href="${r.live}">Open<span class="sr"> ${safe(r.name)}</span></a>` : ''}${r.code.map((c, i) => `<a href="${c}">${i ? 'Site code' : 'Code'}<span class="sr"> of ${safe(r.name)}</span></a>`).join('')}</td></tr>`;
const group = (g) => `
      <tbody data-group="${safe(g.group)}"><tr class="group"><th colspan="4" scope="colgroup">${safe(g.group)}</th></tr>${g.rows.map(line).join('')}</tbody>`;
const skill = ([name, text, links], i) => `
    <div data-skill="${i}"><dt>${safe(name)}</dt><dd>${safe(text)} <span class="see">${links.map(([t, h]) => `<a href="${h}">${safe(t)}</a>`).join('')}</span></dd></div>`;

const count = all.reduce((n, g) => n + g.rows.length, 0);
const filters = [['Everything', count], ...all.map((g) => [g.group, g.rows.length]), ['Live pages', all.flatMap((g) => g.rows).filter((r) => r.live).length]]
  .map(([n, c], i) => `<button type="button" data-show="${safe(n)}" aria-pressed="${!i}">${safe(n)} <span>${c}</span></button>`).join('');
const coin = ([name, pen, n], i) => `<div class="loot coin${i > 9 ? ' extra' : ''}" data-for="${n}" style="background-image:url(img/loot-coin-${pen}.webp)">${safe(name)}</div>`;
/** A toy has a part that moves (a) and one that stays (b). Each is a strip of three drawings. */
const toyArt = (id) => (drawn[id].top === 'a' ? ['b', 'a'] : ['a', 'b']).map((l) => `<i class="${l}" style="background-image:url(img/toy-${id}-${l}.webp)"></i>`).join('');
const toy = (t) => `
      <li><button type="button" class="toy" data-toy="${t.id}" data-say="${safe(t.say)}" aria-label="${safe(t.name)}">${toyArt(t.id)}</button></li>`;

async function build() {
  const parts = { count, mark, word, coins: coins.map(coin).join('') + ['hat', 'meat', 'orange', 'ball'].map((n) => `<div class="loot" data-loot="${n}" style="background-image:url(img/loot-${n}.webp)"></div>`).join(''), site: SITE, studioLive: studio.live, studioCode: studio.code, studioAlt: safe(studio.alt), process: steps.map(step).join(''), pair: pair.map(two).join(''), all: all.map(group).join(''), skills: skills.map(skill).join(''), filters, toys: toys.map(toy).join(''), answers: JSON.stringify(answers).replaceAll('<', '\\u003c'), questions: answers.map((a, i) => `<button type="button" data-answer="${i}">${safe(a.ask)}</button>`).join(''), sheets: sheets.map(sheet).join(''), pencils, tabs: xforge.steps.map(tab).join(''), panels: xforge.steps.map(panel).join(''), live: xforge.live, code: xforge.code };
  const html = (await readFile(join(root, 'src/index.html'), 'utf8')).replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in parts)) throw new Error(`index.html asks for {{${key}}}, which nobody makes`);
    return parts[key];
  });
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await cp(join(root, 'public'), dist, { recursive: true });
  for (const file of ['style.css', 'main.js']) await cp(join(root, 'src', file), join(dist, file));
  await writeFile(join(dist, 'icon.svg'), icon);
  await writeFile(join(dist, 'index.html'), html);
  await check(html);
}

async function check(html) {
  const css = await readFile(join(dist, 'style.css'), 'utf8');
  const wrong = [];
  const refs = [...html.matchAll(/(?:src|href|srcset|data-peek)="([^"]+)"/g), ...`${css}${html}`.matchAll(/url\(["']?([^"')]+)/g)].map((m) => m[1]);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of new Set(refs)) {
    if (/^(https:|data:)/.test(ref)) continue;
    if (ref.startsWith('#') ? !ids.includes(ref.slice(1)) : !existsSync(join(dist, ref))) wrong.push(`goes nowhere: ${ref}`);
  }
  for (const id of ids) if (ids.indexOf(id) !== ids.lastIndexOf(id)) wrong.push(`id used twice: ${id}`);
  for (const [img] of html.matchAll(/<img[^>]*>/g)) if (!/\salt="/.test(img)) wrong.push(`picture without alt: ${img}`);
  if (wrong.length) throw new Error(`Build stopped:\n  ${[...new Set(wrong)].join('\n  ')}`);
  let bytes = 0;
  for (const f of await readdir(dist, { recursive: true, withFileTypes: true })) if (f.isFile()) bytes += (await stat(join(f.parentPath, f.name))).size;
  console.log(`dist/ is ready: ${(bytes / 1024).toFixed(0)} KB, ${new Set(refs).size} links and files checked`);
}

await build();

if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT) || 4786;
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
  let busy = Promise.resolve(), built = Date.now();
  createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    // A reload shows the latest state. Nobody gets a file while the folder is being made.
    if (path === '/' && Date.now() - built > 3000) { built = Date.now(); busy = busy.then(build).catch((e) => console.error(e.message)); }
    await busy;
    const file = join(dist, normalize(path === '/' ? '/index.html' : path));
    const body = file.startsWith(dist) && await readFile(file).catch(() => null);
    res.writeHead(body ? 200 : 404, { 'content-type': types[extname(file)] ?? 'text/plain', 'cache-control': 'no-store' }).end(body || 'Not found');
  }).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
}

