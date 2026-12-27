// Takes pictures of the page and checks it at one size. Start `npm run dev` first.
// Run: node art/look.mjs <out folder> 1366 768. Needs the browser starter of ~/Projects/project-videos.
import { writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
const { openBrowser } = await import(`${homedir()}/Projects/project-videos/kit/browser.mjs`);
const out = process.argv[2];
await mkdir(out, { recursive: true });
const browser = await openBrowser(`${out}/profile-${process.argv[3]}`);

async function look([w, h]) {
  const page = await browser.newPage(), errors = [];
  page.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? 'exception');
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(JSON.stringify(m.params.args.map((a) => a.value)));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text);
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) errors.push(`${m.params.response.status} ${m.params.response.url}`);
  });
  for (const d of ['Page', 'Runtime', 'Log', 'Network']) await page.send(`${d}.enable`);
  await page.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: w < 500 ? 2 : 1, mobile: w < 500 });
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.send('Page.navigate', { url: `http://localhost:${process.env.PORT || 4786}/` });
  await sleep(3400);
  const shoot = async (name) => writeFile(`${out}/${w}-${name}.png`, Buffer.from((await page.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await shoot('hero');
  if (w < 500) { await page.evaluate(`scrollTo({ top: 640, behavior: 'instant' })`); await sleep(500); await shoot('sheets'); await page.evaluate(`scrollTo({ top: 0, behavior: 'instant' })`); }
  const result = await page.evaluate(`(() => {
    const W = innerWidth, wide = [...document.querySelectorAll('.lead *, .sheet *, .pencil, .hold-text *, .big-text *, .facts *, .top *, h2, h3, p, td, th, dd, .hint, .filters *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.sr') && (r.right > W + 1 || r.left < -1); }).map((e) => e.className || e.tagName);
    return { scroll: document.documentElement.scrollWidth - W, wide, pictures: [...document.images].filter((i) => i.getAttribute('src') && i.complete && !i.naturalWidth).map((i) => i.src) };
  })()`);
  await page.evaluate(`document.documentElement.style.scrollBehavior = 'auto'`);
  for (const id of ['studio', 'process', 'triage', 'pair-name', 'all', 'skills', 'about', 'contact']) {
    await page.evaluate(`document.getElementById('${id}').scrollIntoView()`);
    await sleep(id === 'all' ? 2500 : 450); await shoot(id);
  }
  await page.evaluate(`document.querySelector('.pit').scrollIntoView({ block: 'end' })`); await sleep(3200); await shoot('pit');
  await page.evaluate(`scrollTo(0, 1e6)`); await sleep(500); await shoot('end');
  result.status = await page.evaluate(`document.querySelector('.status').textContent`);
  await page.evaluate(`document.querySelector('.theme').click(), document.querySelector('.ask').click(), document.querySelector('[data-answer="1"]').click()`);
  await sleep(1200); await shoot('guide');
  await page.evaluate(`document.querySelector('.close').click(), scrollTo(0, 0)`); await sleep(700); await shoot('night');
  console.log(`${w}x${h}`, JSON.stringify({ ...result, errors }));
  page.close();
}
try { await look(process.argv.slice(3, 5).map(Number)); } finally { await browser.close(); }
