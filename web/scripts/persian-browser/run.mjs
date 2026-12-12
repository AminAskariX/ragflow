import { spawn, execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import assert from 'node:assert/strict';

const output = resolve('persian-browser-report');
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'ragflow-persian-chrome-'));
const origin = 'http://127.0.0.1:9223';
const url = origin + '/scripts/persian-browser/index.html';
const children = [];
const report = [];
let ws;
let command;
let viteLog = '';
let chromeLog = '';
const browserEvents = [];
const start = (file, args, append) => {
  const child = spawn(file, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', chunk => append(chunk.toString()));
  child.stderr.on('data', chunk => append(chunk.toString()));
  child.on('error', error => append(String(error)));
  children.push(child);
  return child;
};
const waitFor = async (label, fn, timeout = 120000) => {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    try { const result = await fn(); if (result) return result; } catch (error) { last = error; }
    await sleep(250);
  }
  throw Error('Timed out: ' + label + (last ? ': ' + last.message : ''));
};

try {
  const chrome = process.env.CHROME_BIN || ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].find(name => {
    try { execFileSync('which', [name], { stdio: 'ignore' }); return true; } catch { return false; }
  });
  assert.ok(chrome, 'A Chromium-family browser is required');
  start(process.execPath, ['node_modules/vite/bin/vite.js', '--config', 'scripts/persian-browser/vite.config.mjs', '--host', '127.0.0.1', '--port', '9223', '--strictPort'], x => { viteLog += x; });
  await waitFor('Vite smoke page', async () => {
    const response = await fetch(url);
    return response.ok && (await response.text()).includes('Persian browser smoke fixture');
  });
  start(chrome, ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--disable-background-networking', '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], x => { chromeLog += x; });
  const port = await waitFor('DevTools port', async () => (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]);
  const target = await waitFor('browser page', async () => (await (await fetch('http://127.0.0.1:' + port + '/json/list')).json()).find(x => x.type === 'page'));
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, reject) => {
    const timer = setTimeout(() => reject(Error('DevTools connection timeout')), 10000);
    ws.addEventListener('open', () => { clearTimeout(timer); ok(); }, { once: true });
    ws.addEventListener('error', () => { clearTimeout(timer); reject(Error('DevTools connection failed')); }, { once: true });
  });
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', event => {
    const response = JSON.parse(event.data);
    if (['Runtime.exceptionThrown', 'Log.entryAdded'].includes(response.method)) browserEvents.push(response);
    const item = pending.get(response.id);
    if (!item) return;
    clearTimeout(item.timer);
    pending.delete(response.id);
    if (response.error) item.reject(Error(response.error.message)); else item.ok(response.result);
  });
  command = (method, params = {}) => new Promise((ok, reject) => {
    const key = ++id;
    const timer = setTimeout(() => { pending.delete(key); reject(Error('DevTools timeout: ' + method)); }, 20000);
    pending.set(key, { ok, reject, timer });
    ws.send(JSON.stringify({ id: key, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const wait = (label, expression) => waitFor(label, () => evaluate(expression));
  const click = id => evaluate('document.getElementById(' + JSON.stringify(id) + ').click(); true');
  const screenshot = async name => {
    const result = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(output, name + '.png'), Buffer.from(result.data, 'base64'));
  };

  await command('Page.enable');
  await command('Runtime.enable');
  await command('Log.enable');
  await command('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Tehran' });
  await command('Page.navigate', { url });
  await wait('Persian fixture', "document.querySelector('#smoke-date')?.value === '۱۴۰۳/۱۲/۳۰ ۱۳:۳۰:۴۵' && document.documentElement.lang === 'fa'");
  assert.equal(await evaluate("document.documentElement.dir"), 'rtl');
  assert.equal(await evaluate("document.querySelector('[data-testid=smoke-tabs]').dir"), 'rtl');
  assert.equal(await evaluate("document.querySelector('nav').getAttribute('aria-label')"), 'مسیر پیمایش');
  assert.equal(await evaluate("getComputedStyle(document.getElementById('technical-input')).direction"), 'ltr');
  assert.equal(await evaluate("(async () => {const faces = await document.fonts.load('400 16px Vazirmatn', 'فارسی'); return faces.some(face => face.status === 'loaded') && getComputedStyle(document.getElementById('font-sample')).fontFamily.includes('Vazirmatn');})()"), true);
  assert.equal(await evaluate("document.querySelector('#calendar-fixture [dir=rtl]') !== null"), true);
  report.push({ check: 'Persian direction, calendar, technical input and local font', passed: true });


  assert.equal(await evaluate("getComputedStyle(document.querySelector('#table-fixture th')).textAlign"), 'start');
  assert.equal(await evaluate("document.getElementById('date-picker-range').textContent.includes('۱۴۰۳/۱۲/۳۰')"), true);
  await command('Emulation.setDeviceMetricsOverride', { width: 360, height: 900, deviceScaleFactor: 1, mobile: false });
  await click('date-picker-range');
  await wait('real Persian range popup', "document.querySelector('[role=dialog] [dir=rtl]') !== null");
  await sleep(250);
  assert.equal(await evaluate("(() => {const el = document.querySelector('[role=dialog]'); return el.getBoundingClientRect().width <= innerWidth;})()"), true, 'Range popup wider than mobile viewport');
  await screenshot('range-mobile');
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait('range popup closes', "document.querySelector('[role=dialog] [dir=rtl]') === null");
  await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await click('date-picker-range');
  await wait('two Persian range months', "Array.from(document.querySelectorAll('[role=dialog] td:not([data-outside]) button')).filter(b => b.textContent.trim() === '۱' && !b.disabled).length === 2");
  await screenshot('range-desktop');
  await evaluate("Array.from(document.querySelectorAll('[role=dialog] td:not([data-outside]) button')).filter(b => b.textContent.trim() === '۱' && !b.disabled).at(-1).click(); true");
  await wait('actual range callback crosses Nowruz', "document.getElementById('raw-range').textContent === '2025-03-20|2025-03-21'");
  assert.equal(await evaluate("document.getElementById('date-picker-range').textContent.includes('۱۴۰۴/۰۱/۰۱')"), true);
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait('range popup closed after selection', "document.querySelector('[role=dialog] [dir=rtl]') === null");
  report.push({ check: 'Real Persian range selection across Nowruz, mobile popup and logical table heading', passed: true });

  await evaluate("document.getElementById('smoke-date').focus(); document.getElementById('smoke-date').select(); true");
  await command('Input.insertText', { text: '۱۴۰۴/۰۱/۰۱ ۱۲:۳۰:۰۰' });
  await evaluate("document.getElementById('blur-target').focus(); true");
  await wait('typed Jalali date commit', "document.getElementById('raw-date').textContent === '2025-03-21'");
  report.push({ check: 'Actual browser input and Gregorian callback', passed: true });

  await click('lang-en');
  await wait('English switch', "document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr' && document.getElementById('smoke-date').value === '2025-03-21 12:30:00'");
  await click('lang-fa');
  await wait('Persian alias and persistence', "document.documentElement.lang === 'fa' && localStorage.getItem('lng') === 'fa'");
  await command('Page.reload');
  await wait('Persian after reload', "document.documentElement.lang === 'fa' && document.querySelector('#smoke-date')?.value === '۱۴۰۳/۱۲/۳۰ ۱۳:۳۰:۴۵'");
  report.push({ check: 'Language switch, normalized locale and reload persistence', passed: true });

  for (const theme of ['light', 'dark']) {
    await click('theme-' + theme);
    await wait('theme ' + theme, 'document.documentElement.classList.contains(' + JSON.stringify(theme) + ')');
    for (const width of [360, 768, 1440]) {
      await command('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await sleep(300);
      assert.equal(await evaluate("(() => {const el = document.getElementById('smoke-fixture'); return el.scrollWidth <= el.clientWidth + 2 && document.documentElement.scrollWidth <= innerWidth + 2;})()"), true, 'Fixture overflows at ' + width + ' ' + theme);
      await screenshot(theme + '-' + width);
      report.push({ check: 'Fixture width and screenshot', theme, width, passed: true });
    }
  }
  await evaluate("document.querySelector('#persian-input-select input').focus(); true");
  await command('Input.insertText', { text: 'كتاب فارسي' });
  await wait('normalized Persian label suggestion', "Array.from(document.querySelectorAll('[data-state=open]')).some(el => el.textContent.includes('کتاب فارسی'))");
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await wait('original option ID', "document.getElementById('selected-option-id').textContent === 'catalog-42'");
  report.push({ check: 'Normalized Persian label commits the original option ID', passed: true });
  await evaluate("document.querySelector('#ambiguous-input-select input').focus(); true");
  await command('Input.insertText', { text: 'کتاب' });
  await wait('duplicate label popup', "Array.from(document.querySelectorAll('[data-state=open]')).some(el => el.textContent.includes('کتاب'))");
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await sleep(200);
  assert.equal(await evaluate("document.getElementById('ambiguous-option-id').textContent"), '');
  await evaluate("document.getElementById('blur-target').focus(); true");
  await sleep(300);
  assert.equal(await evaluate("document.getElementById('ambiguous-option-id').textContent"), '');
  report.push({ check: 'Duplicate labels do not silently select an ID on Enter or blur', passed: true });

  await evaluate("document.querySelector('#ambiguous-input-select input').focus(); document.querySelector('#ambiguous-input-select input').select(); true");
  await command('Input.insertText', { text: 'برچسب جدید' });
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await evaluate("document.getElementById('blur-target').focus(); true");
  await sleep(300);
  assert.equal(await evaluate("document.getElementById('ambiguous-option-id').textContent"), '');
  assert.equal(await evaluate("document.querySelector('#ambiguous-input-select input').value"), '');
  report.push({ check: 'Escape cancels uncommitted input without a delayed tag creation', passed: true });
  console.log(JSON.stringify({ status: 'passed', checks: report }, null, 2));
} catch (error) {
  report.push({ check: String(error), passed: false });
  if (command) {
    try {
      const screenshot = await command('Page.captureScreenshot', { format: 'png' });
      await writeFile(join(output, 'failure.png'), Buffer.from(screenshot.data, 'base64'));
    } catch {}
  }
  console.error(error);
  process.exitCode = 1;
} finally {
  await writeFile(join(output, 'report.json'), JSON.stringify({ checks: report }, null, 2));
  await writeFile(join(output, 'vite.log'), viteLog);
  await writeFile(join(output, 'chromium.log'), chromeLog);
  await writeFile(join(output, 'browser-events.json'), JSON.stringify(browserEvents, null, 2));
  ws?.close();
  for (const child of children) child.kill('SIGTERM');
  await sleep(500);
  for (const child of children) if (child.exitCode === null) child.kill('SIGKILL');
  await rm(profile, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
}
