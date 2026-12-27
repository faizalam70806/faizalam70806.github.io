// Makes public/preview.png for link previews, and draws the map of d365-fo-brain. Start `npm run dev` first.
// Run: node art/render.mjs <out folder>
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
const { openBrowser } = await import(`${homedir()}/Projects/project-videos/kit/browser.mjs`);
const out = process.argv[2];
await mkdir(out, { recursive: true });
const browser = await openBrowser(`${out}/profile-r`);
const p = await browser.newPage();
await p.send('Page.enable'); await p.send('Runtime.enable');
await p.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
const shoot = async (file) => writeFile(file, Buffer.from((await p.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
try {
  await p.send('Page.navigate', { url: `http://localhost:${process.env.PORT || 4786}/` });
  await sleep(1500);
  // The hero itself, with bigger text and without what is too small to read in a preview.
  await p.evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.top, .sheets, .hint, .lead .go, .how, .pencils, .tools, .ask { display: none } .hero { --letters: 1130px; height: 630px; min-height: 0 } .word { top: 74px } .toys { --toy: 142px; padding: 0 36px 24px 0; gap: 0 } .toys li:last-child { display: none } .lead { bottom: 34px; width: 440px } .who { font-size: 35px }'; document.head.append(s); document.querySelector('.who').textContent = 'Faiz Alam builds Dynamics 365 F&O extensions and AI agents.'; })()`);
  await sleep(500);
  await shoot('public/preview.png');
  const svg = await readFile(`${homedir()}/Projects/d365-fo-brain/assets/wiki-graph.svg`, 'utf8');
  await p.evaluate(`document.body.innerHTML = ${JSON.stringify(`<style>body{background:#0b1020;margin:0;display:grid;place-items:center;height:630px;overflow:hidden}body>svg{height:930px;width:auto}</style>`)} + ${JSON.stringify(svg)}`);
  await sleep(500);
  await shoot(`${out}/brain.png`);
} finally { await browser.close(); }
