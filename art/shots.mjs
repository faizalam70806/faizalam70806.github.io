// Takes the real pictures of XFORGE++ from its live page. Needs the browser starter of ~/Projects/project-videos.
// Run: node art/shots.mjs <out folder> [width] [height]
import { writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
const { openBrowser } = await import(`${homedir()}/Projects/project-videos/kit/browser.mjs`);

const out = process.argv[2];
await mkdir(out, { recursive: true });
const [W, H] = [Number(process.argv[3] ?? 1280), Number(process.argv[4] ?? 760)];
const browser = await openBrowser(`${out}/profile`);
const LINES = ['real total;', 'int cup;', '', 'for (cup = 1; cup <= 3; cup++)', '{', '    total += 2.5;', '}', '', 'System.out.println(strFmt("3 cups of tea cost %1.", total));'];

try {
  const page = await browser.newPage();
  await page.send('Page.enable'); await page.send('Runtime.enable');
  await page.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: W < 1000 ? 1.7 : 1.5, mobile: false });
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const until = async (test, seconds = 15) => {
    for (const end = Date.now() + seconds * 1000; !(await page.evaluate(`!!(${test})`).catch(() => false));) {
      if (Date.now() > end) throw new Error(`Waited too long for ${test}`);
      await sleep(60);
    }
  };
  const click = async (find) => {
    await until(find);
    const [x, y] = await page.evaluate(`(() => { const r = (${find}).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await page.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
    await sleep(350);
  };
  const key = async (name, code, modifiers = 0, text) => {
    const k = { key: name, code: name.length === 1 ? `Key${name.toUpperCase()}` : name, windowsVirtualKeyCode: code, modifiers, text };
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', ...k }); await page.send('Input.dispatchKeyEvent', { type: 'keyUp', ...k });
    await sleep(120);
  };
  const button = (text) => `[...document.querySelectorAll('button')].find((b) => b.offsetParent && (b.title.startsWith(${JSON.stringify(text)}) || b.textContent.trim().startsWith(${JSON.stringify(text)})))`;
  const shoot = async (name) => {
    await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: W - 4, y: H - 4 });
    await sleep(500);
    const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
    await writeFile(`${out}/${name}.png`, Buffer.from(data, 'base64'));
    console.log(name);
  };
  await page.send('Page.navigate', { url: 'https://faizalam70806.github.io/xforge/' });
  await until(`document.querySelector('.monaco-editor .view-line')`, 25);
  await sleep(1200);
  await click(button('New class'));
  await click(`[...document.querySelectorAll('[role=menuitem]')].find((b) => b.textContent.startsWith('New class'))`);
  await key('a', 65, 2); await page.send('Input.insertText', { text: 'TeaPrice' }); await key('Enter', 13, 0, '\r');
  await sleep(700);
  await click(`document.querySelector('.monaco-editor .view-lines')`);
  await key('a', 65, 2); await key('Delete', 46);
  // Pasting keeps the code as it is, typing would move the lines in.
  await page.evaluate(`(() => { const d = new DataTransfer(); d.setData('text/plain', ${JSON.stringify(LINES.join('\n'))}); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); })()`);
  await until(`document.querySelector('.view-lines').textContent.includes('println')`, 5);
  await key('Home', 36);
  await sleep(1300);
  await shoot('write');
  await click(button('Error List'));
  await until(`document.querySelector('.fix')`);
  await shoot('fix');
  await click(`document.querySelector('.fix')`);
  await click(`document.querySelector('.key.run')`);
  await until(`document.querySelector('.log .entry')`);
  await shoot('run');
  await page.evaluate('document.activeElement.blur()');
  await key('F10', 121);
  await until(`document.querySelector('.steps:not([hidden])') && document.querySelector('.var')`);
  for (let i = 0; i < 6; i++) { await key('F10', 121); await sleep(250); }
  await shoot('debug');
} finally { await browser.close(); }
