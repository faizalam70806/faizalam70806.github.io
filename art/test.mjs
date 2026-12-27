// Run: node art/test.mjs <folder for the browser> motion|hold|rest
// Checks what a picture cannot show: pulling, clicks, keyboard, reduced motion, contrast and frame rate. Start `npm run dev` first.
import { homedir } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
const { openBrowser } = await import(`${homedir()}/Projects/project-videos/kit/browser.mjs`);
const browser = await openBrowser(`${process.argv[2]}/profile-${process.argv[3]}`);
const say = (ok, what) => { console.log(ok ? 'ok  ' : 'FAIL', what); if (!ok) process.exitCode = 1; };
async function open(calm) {
  const p = await browser.newPage();
  for (const d of ['Page', 'Runtime']) await p.send(`${d}.enable`);
  await p.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  await p.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  if (calm) await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await p.send('Page.navigate', { url: `http://localhost:${process.env.PORT || 4786}/` });
  await sleep(2600);
  p.mouse = (type, x, y) => p.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mouseMoved' ? 0 : 1 });
  p.key = async (key, code, modifiers = 0) => { await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: code, modifiers, text: key === 'Enter' ? '\r' : undefined }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: code }); await sleep(40); };
  p.middle = (css) => p.evaluate(`(() => { const r = document.querySelector('${css}').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
  return p;
}
const shape = (css) => `document.querySelector('${css}').style.transform`;
async function motion() {
  const p = await open(false), at = 'location.href';
  const url = await p.evaluate(at);
  const [x, y] = await p.middle('.sheets li:nth-child(2) .sheet');
  await p.mouse('mousePressed', x, y);
  for (let i = 1; i <= 8; i++) { await p.mouse('mouseMoved', x - i * 22, y - i * 8); await sleep(16); }
  say((await p.evaluate(shape('.sheets li:nth-child(2) .sheet'))).includes('scale'), 'a pulled sheet moves and stretches');
  await p.mouse('mouseReleased', x - 176, y - 64); await sleep(900);
  const [nx, ny] = await p.middle('.sheets li:nth-child(2) .sheet');
  say(Math.hypot(nx - x + 176, ny - y + 64) < 3 && await p.evaluate(`${at} === '${url}'`), `it stays where it was dropped (${Math.hypot(nx - x + 176, ny - y + 64).toFixed(1)} px off) and opens nothing`);
  await p.evaluate(`document.querySelector('.tidy').click()`); await sleep(1200);
  say(await p.evaluate(`${shape('.sheets li:nth-child(2) .sheet')} === '' && document.querySelector('.tidy').hidden`), 'Tidy up brings it back');
  const [lx, ly] = await p.middle('.letter');
  await p.mouse('mousePressed', lx - 40, ly);
  for (let i = 1; i <= 6; i++) { await p.mouse('mouseMoved', lx - 40, ly + i * 20); await sleep(16); }
  say(/scale\([\d.]+, 1\.[1-9]/.test(await p.evaluate(shape('.letter'))), 'a letter gets longer');
  await p.mouse('mouseReleased', lx - 40, ly + 120); await sleep(1900);
  say(await p.evaluate(`${shape('.letter')} === ''`), 'and goes back');
  // Luffy: a quick pull on the small fist, onto a sheet and into the air.
  const [fx, fy] = await p.middle('.fist'), drag = async (tx, ty) => { await p.mouse('mousePressed', fx, fy); for (let i = 1; i <= 8; i++) { await p.mouse('mouseMoved', fx + (tx - fx) * i / 8, fy + (ty - fy) * i / 8); await sleep(16); } await sleep(350); };
  await drag(fx - 420, fy + 260);
  const end = await p.middle('.fist');
  say(Math.hypot(end[0] - fx + 420, end[1] - fy - 260) < 6 && await p.evaluate(`document.querySelector('.arm').style.visibility === '' && document.querySelector('.arm path:last-child').getAttribute('d').length > 20`), 'the fist follows the hand and the arm goes with it');
  await p.mouse('mouseReleased', fx - 420, fy + 260); await sleep(2200);
  say(await p.evaluate(`${shape('.fist')} === '' && document.querySelector('.arm').style.visibility === 'hidden' && ${at} === '${url}'`), 'let go over nothing: it snaps home and opens nothing');
  const [sx, sy] = await p.middle('.sheets li:nth-child(3) .sheet');
  await drag(sx, sy); await p.mouse('mouseReleased', sx, sy); await sleep(900);
  say(await p.evaluate(`location.hash === '#late'`), 'let go over a sheet: that project opens');
  await p.evaluate(`history.replaceState(null, '', '/')`); await sleep(900);
  await p.evaluate(`scrollTo({ top: 0, behavior: 'instant' })`); await sleep(1500);
  const fps = await p.evaluate(`new Promise((done) => { const t = []; const f = (n) => { t.push(n); scrollBy({ top: 24, behavior: 'instant' }); t.length < 300 ? requestAnimationFrame(f) : done(t.slice(1).map((v, i) => v - t[i]).sort((a, b) => a - b)); }; requestAnimationFrame(f); })`);
  say(fps[Math.floor(fps.length * .95)] < 20, `scrolling: a frame takes ${fps[149].toFixed(1)} ms in the middle, ${fps[Math.floor(fps.length * .95)].toFixed(1)} ms at 95%, ${fps.at(-1).toFixed(1)} ms at worst`);
  await p.evaluate(`scrollTo({ top: 0, behavior: 'instant' })`); await sleep(200);
  const [cx, cy] = await p.middle('.sheets .sheet');
  await p.mouse('mousePressed', cx, cy); await p.mouse('mouseReleased', cx, cy); await sleep(200);
  say(await p.evaluate(`location.hash === '#xforge'`), 'a simple click on a sheet still opens it');
}
async function hold() {
  const p = await open(false);
  await p.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.buzz = []; navigator.vibrate = (x) => (buzz.push(x), true);' });
  await p.send('Page.reload'); await sleep(2200);
  await p.evaluate(`document.querySelector('.pit').scrollIntoView({ block: 'center', behavior: 'instant' }); window.frames_ = []; let t0 = performance.now(); (function f(n) { frames_.push(n - t0); t0 = n; requestAnimationFrame(f); })(t0)`);
  await sleep(1500);
  const ft = await p.evaluate(`frames_.slice(5).sort((a, b) => a - b)[Math.floor((frames_.length - 5) * .95)]`);
  say(ft < 20, `coins falling: 95% of the frames take ${ft.toFixed(1)} ms or less`);
  await sleep(5500);
  const state = `(() => { const pit = document.querySelector('.pit').getBoundingClientRect(); return [...document.querySelectorAll('.loot')].filter((e) => e.offsetWidth).map((e) => { const r = e.getBoundingClientRect(), a = new DOMMatrix(e.style.transform); return [a.e, a.f, e.offsetWidth / 2, e.textContent]; }); })()`;
  const a = await p.evaluate(state); await sleep(700); const b = await p.evaluate(state);
  const [W, H] = await p.evaluate(`[document.querySelector('.pit').clientWidth, document.querySelector('.pit').clientHeight]`);
  say(a.every(([x, y], i) => Math.hypot(x - b[i][0], y - b[i][1]) < .5), 'they come to rest');
  say(b.every(([x, y]) => x > 20 && x < W - 20 && y > -200 && y < H - 60), `all ${b.length} lie inside`);
  let worst = 0; for (let i = 0; i < 16; i++) for (let k = i + 1; k < 16; k++) worst = Math.max(worst, (b[i][2] + b[k][2]) / 1.05 - Math.hypot(b[i][0] - b[k][0], b[i][1] - b[k][1]));
  say(worst < 3, `no coin lies in another (${worst.toFixed(1)} px at most)`);
  const [x, y] = await p.middle('.loot');
  await p.mouse('mousePressed', x, y); await p.mouse('mouseReleased', x, y); await sleep(120);
  say(await p.evaluate(`document.querySelector('.lit dt')?.textContent.startsWith('X++') && document.querySelector('.found').textContent.includes('Vendor Delivery') && buzz.length > 0`), 'a tap on the X++ coin says where it is used, and buzzes');
  await sleep(1500);
  const [gx, gy] = await p.middle('.loot');
  await p.mouse('mousePressed', gx, gy); for (let i = 1; i <= 6; i++) { await p.mouse('mouseMoved', gx + i * 30, gy - i * 30); await sleep(16); }
  await sleep(150); const held = await p.middle('.loot'); await p.mouse('mouseReleased', gx + 180, gy - 180);
  say(Math.hypot(held[0] - gx - 180, held[1] - gy + 180) < 40, 'a coin follows the hand'); await sleep(2500);
  const before = await p.evaluate(state); await p.evaluate(`document.querySelector('.shake').click()`); await sleep(400); const after = await p.evaluate(state);
  say(before.some(([, v], i) => Math.abs(v - after[i][1]) > 60), 'Shake the ship shakes it');
  await sleep(3000);
  await p.evaluate(`dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: 45, gamma: 40 }))`); await sleep(2500);
  const tilted = await p.evaluate(state), mean = (s) => s.reduce((n, c) => n + c[0], 0) / s.length;
  say(mean(tilted) > mean(after) + 40, 'tilting the phone rolls them to one side');
}
async function keys() {
  const p = await open(false), path = [];
  await p.evaluate(`document.documentElement.style.scrollBehavior = 'auto'`); // measure where the page ends up, not the way there
  for (let i = 0; i < 90; i++) {
    await p.key('Tab', 9);
    const [name, ring, seen] = await p.evaluate(`(async () => { const e = document.activeElement; if (e === document.body) return ['END', 1, 1]; await new Promise((r) => setTimeout(r, 40)); const s = getComputedStyle(e), r = e.getBoundingClientRect(); return [(e.querySelector('.name, .t') ?? e).textContent.trim().slice(0, 24) || e.getAttribute('aria-label'), s.outlineStyle !== 'none', r.top >= 0 && r.bottom <= innerHeight + 1 && (e.closest('.top, .skip') || document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('a, button') === e)]; })()`);
    if (name === 'END') break;
    path.push(name + (ring ? '' : ' (NO RING)') + (seen ? '' : ' (OFF SCREEN)'));
  }
  console.log('     Tab goes:', path.length, 'stops:', path.join(' > '));
  say(!/NO RING|OFF SCREEN/.test(path.join()) && path.length > 45, 'every stop of the Tab key is visible');
  await p.evaluate(`document.querySelector('#tab-write').focus()`);
  await p.key('ArrowDown', 40); await p.key('ArrowDown', 40);
  say(await p.evaluate(`document.activeElement.id === 'tab-run' && document.querySelector('.window .on').id === 'panel-run'`), 'arrow keys change the step');
  // Contrast: text against flat colours is computed, the text on the sky against the brightest pixel behind it.
  const pairs = { 'ink on paper': ['#2a2b35', '#fbfaf5'], 'soft on paper': ['#555764', '#fbfaf5'], 'hint on paper': ['#1f5dbd', '#fbfaf5'], 'soft on black paper': ['#c5c7d1', '#1e2028'], 'soft on lifted black': ['#c5c7d1', '#2a2d38'], 'hint on black paper': ['#86b8ff', '#1e2028'], 'yellow on black paper': ['#ffd23a', '#1e2028'], 'button': ['#2a2b35', '#ffd23a'], 'number on a poster': ['#a01f17', '#f7e2ae'], 'ink on a poster': ['#2a2b35', '#f7e2ae'], 'coins hint': ['#7438ac', '#fbfaf5'], 'coins hint at night': ['#c8a3f7', '#1e2028'], 'your question': ['#ffffff', '#1f5dbd'] };
  const L = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  for (const [n, [a, b]] of Object.entries(pairs)) { const [x, y] = [L(a), L(b)].sort((m, k) => k - m), q = (x + .05) / (y + .05); say(q >= 4.5, `contrast ${n}: ${q.toFixed(1)}`); }
  // Headings have paper between their strokes: measure the mean colour inside the letters.
  for (const night of [false, true]) {
    if (night) { await p.evaluate(`document.querySelector('.theme').click()`); await sleep(1000); }
    const worst = await p.evaluate(`(async () => {
      const get = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = new OffscreenCanvas(420, 420).getContext('2d'); return [i, c]; };
      const f = (x) => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4, out = [];
      for (const h of document.querySelectorAll('h2:not(.guide h2)')) {
        const s = getComputedStyle(h), dark = s.getPropertyValue('--hatch').includes('black'), [i, c] = await get(dark ? 'img/hatch-black.webp' : 'img/hatch.webp');
        c.fillStyle = s.getPropertyValue('--pen') || s.getPropertyValue('--red'); c.fillRect(0, 0, 420, 420); c.drawImage(i, 0, 0);
        const d = c.getImageData(0, 0, 420, 420).data; let l = 0; for (let k = 0; k < d.length; k += 4) l += .2126 * f(d[k]) + .7152 * f(d[k + 1]) + .0722 * f(d[k + 2]);
        l /= d.length / 4; const g = dark ? .0144 : .955, [a, b] = [l, g].sort((m, n) => n - m); out.push([(a + .05) / (b + .05), h.textContent]);
      }
      return out.sort((a, b) => a[0] - b[0])[0]; })()`);
    say(worst[0] >= 3, `headings ${night ? 'at night' : 'by day'}, large text needs 3: the weakest has ${worst[0].toFixed(1)} (${worst[1]})`);
  }
}
async function extras() {
  const p = await open(false), rows = `[...document.querySelectorAll('tbody tr:not(.group)')].filter((r) => r.offsetParent).length`;
  const counts = [];
  for (const n of await p.evaluate(`[...document.querySelectorAll('[data-show]')].map((b) => b.dataset.show)`)) { await p.evaluate(`document.querySelector('[data-show="${n}"]').click()`); counts.push(await p.evaluate(`${rows} === +document.querySelector('[aria-pressed=true] span').textContent`)); }
  say(counts.length === 5 && counts.every(Boolean), 'each filter shows as many projects as it says');
  await p.evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.toy').click()`);
  say(await p.evaluate(`document.querySelector('.says').textContent.includes('XFORGE++') && document.getAnimations().some((a) => a.animationName === 'spark')`), 'a drawing moves and says something');
  const colours = `(() => { const c = document.querySelector('.drawing'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let k = 3; k < d.length; k += 4) n += d[k] > 0; return n; })()`;
  await p.evaluate(`document.querySelector('.pencil').click()`);
  const [wx, wy] = await p.middle('.word');
  await p.mouse('mousePressed', wx, wy); for (let i = 1; i < 9; i++) await p.mouse('mouseMoved', wx + i * 12, wy + (i % 2) * 20); await p.mouse('mouseReleased', wx + 96, wy);
  say(await p.evaluate(colours) > 500, 'a pencil draws on the page');
  const before = await p.evaluate(colours), [tx, ty] = await p.middle('.who');
  await p.mouse('mousePressed', tx, ty); for (let i = 1; i < 9; i++) await p.mouse('mouseMoved', tx + i * 12, ty + i * 5); await p.mouse('mouseReleased', tx + 96, ty + 40);
  say(await p.evaluate(colours) > before + 300 && await p.evaluate(`getSelection().toString() === ''`), 'it draws under the text too, and selects none of it');
  await p.evaluate(`document.querySelector('.rub').click()`); await p.key('Escape', 27);
  say(await p.evaluate(`${colours} === 0 && !document.querySelector('.hero.holding') && document.querySelector('.rub').hidden`), 'Rub it out clears it, Escape puts the pencil down');
  await p.evaluate(`document.querySelector('.sound').click()`); await sleep(150);
  say(await p.evaluate(`document.querySelector('.sound').getAttribute('aria-pressed') === 'true' && localStorage.sound === 'on'`), 'the sound switch works and is remembered');
  await p.evaluate(`for (let i = 0; i < 5; i++) document.querySelector('.luffy').click()`); await sleep(100);
  say(await p.evaluate(`document.querySelector('.gear') !== null`), 'five clicks on Luffy find the secret');
  await p.evaluate(`document.querySelector('table').scrollIntoView({ behavior: 'instant' })`); await sleep(300);
  const [ox, oy] = await p.middle('[data-peek*=tennis]');
  await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: ox, y: oy }); await sleep(500);
  say(await p.evaluate(`!document.querySelector('.peek').hidden && document.querySelector('.peek img').naturalWidth === 440`), 'the list shows a picture of the project');
  await p.evaluate(`document.querySelector('.theme').click()`); await sleep(1000);
  const night = `document.documentElement.classList.contains('dark')`;
  const was = await p.evaluate(night); await p.send('Page.reload'); await sleep(1800);
  say(was && await p.evaluate(night), 'night stays after a reload');
  await p.evaluate(`document.querySelector('.ask').click()`);
  const ask = async (q) => { await p.evaluate(`document.querySelector('#question').value = ${JSON.stringify(q)}; document.querySelector('.guide form').requestSubmit()`); return p.evaluate(`document.querySelector('.talk p:last-child').textContent`); };
  say((await ask('do you know python and sql?')).startsWith('X++, Python') && (await ask('are you open for an internship')).startsWith('Yes') && (await ask('best pizza')).startsWith('I have no answer'), 'the guide answers, and admits what it does not know');
  await p.key('Escape', 27); await sleep(100);
  say(await p.evaluate(`!document.querySelector('.guide').open`), 'Escape closes the guide');
}
async function calm() {
  const p = await open(true);
  say(await p.evaluate(`document.getAnimations().filter((a) => a.playState === 'running').length === 0`), 'reduced motion: nothing moves by itself');
  const [x, y] = await p.middle('.sheet');
  await p.mouse('mousePressed', x, y); for (let i = 1; i < 6; i++) await p.mouse('mouseMoved', x - i * 20, y);
  say(await p.evaluate(`${shape('.sheet')} === ''`), 'reduced motion: sheets do not stretch');
  await p.mouse('mouseReleased', x - 100, y);
}
// `motion` measures the frame rate, so let nothing else run beside it.
try { if (process.argv[3] === 'motion') await motion(); else if (process.argv[3] === 'hold') await hold(); else await Promise.all([keys(), calm(), extras()]); } finally { await browser.close(); }
