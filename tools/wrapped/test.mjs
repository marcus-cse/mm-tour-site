/* SPDX-License-Identifier: MIT · © 2026 Marcus Maldonado · https://marcus.band */
// Serves docs/ locally and checks the latest year in Chrome: downloads, navigation, phone sharing.   node test.mjs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';
const docs = path.join(import.meta.dirname, '../../docs');
const types = { '.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.css': 'text/css', '.js': 'text/javascript', '.ico': 'image/x-icon' };
const server = http.createServer((q, s) => {
  let f = path.join(docs, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
  if (!fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const site = `http://127.0.0.1:${server.address().port}`, year = fs.readdirSync(docs + '/wrapped').filter(f => /^\d{4}$/.test(f)).sort().at(-1);
const dir = `${docs}/wrapped/${year}/`, pngs = fs.readdirSync(dir + 'png').sort(), fails = [];
const check = (ok, what) => { console.log(ok ? 'ok  ' : 'FAIL', what); if (!ok) fails.push(what); };
const browser = await chromium.launch({ channel: 'chrome' });
async function open(options, prepare) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(8000);
  if (prepare) await page.addInitScript(prepare);
  page.on('pageerror', e => check(false, 'page error: ' + e.message));
  page.on('response', r => r.status() >= 400 && check(false, `${r.status()} ${r.url()}`));
  page.on('request', r => !/^(data|blob):/.test(r.url()) && !r.url().startsWith(site) && check(false, 'outside request: ' + r.url()));
  await page.goto(site + '/wrapped/'); await page.waitForURL(`**/wrapped/${year}/`); await page.waitForFunction(() => window.READY);
  return page;
}
async function desktop() {
  const p = await open({ viewport: { width: 1280, height: 800 } });
  check(await p.evaluate(() => performance.getEntriesByType('resource').every(r => !r.name.includes('/png/'))), 'PNGs wait for a click');
  check(await p.evaluate(() => STORIES.length) === pngs.length, `${pngs.length} stories`);
  for (const [i, f] of pngs.entries()) {
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('#save')]);
    const got = fs.readFileSync(await d.path());
    check(d.suggestedFilename() === f && got.equals(fs.readFileSync(dir + 'png/' + f)) && got.readUInt32BE(16) === 1080 && got.readUInt32BE(20) === 1920, f);
    if (i < pngs.length - 1) await p.click('#next');
  }
  await p.click('#prev'); await p.keyboard.press('ArrowLeft');
  check((await p.textContent('#count')).startsWith(pngs.length - 2 + ' '), 'going back');
  check(await p.evaluate(() => new URL(document.getElementById('home').href).pathname) === '/', 'home link');
}
async function phone() {
  const p = await open({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true }, () => {
    navigator.canShare = () => true; navigator.share = async d => { window.SHARED = d.files[0].name + ' ' + d.files[0].type; };
  });
  await p.tap('#next');
  check((await p.textContent('#count')).startsWith('2 '), 'phone tap');
  await p.tap('#save'); await p.waitForFunction(() => window.SHARED);
  check(await p.evaluate(() => SHARED) === pngs[1] + ' image/png', 'phone share gets the PNG');
  check(await p.evaluate(() => { const r = document.getElementById('save').getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth; }), 'phone layout fits');
  if (process.env.SHOTS) { await p.waitForTimeout(1300); await p.screenshot({ path: process.env.SHOTS + '/phone.png' }); }
}
try { await Promise.all([desktop(), phone()]); } catch (e) { check(false, e.message); } finally { await browser.close(); server.close(); }
process.exit(fails.length ? 1 : 0);
