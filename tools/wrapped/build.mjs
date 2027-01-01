/* SPDX-License-Identifier: MIT · © 2026 Marcus Maldonado · https://marcus.band */
// Sheet -> stats -> stories -> docs/wrapped/<year>/.   node build.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { geoAlbersUsa, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import { chromium } from 'playwright-core';
const require = createRequire(import.meta.url);
const here = import.meta.dirname + '/';
const read = f => fs.readFileSync(here + f);
const YEAR = '2026', HOME = [32.7767, -96.797]; // Dallas
const SITE = here + '../../docs/wrapped/', OUT = `${SITE}${YEAR}/`;

// ---- data: same sheet the site uses, URL read from the site's own source
const SHEET = fs.readFileSync(here + '../../docs/assets/js/sheet.js', 'utf8').match(/SHEET_URL = '([^']+)'/)[1];
const res = await fetch(SHEET);
if (!res.ok) throw new Error('Sheet fetch failed: ' + res.status);
const parse = line => [...line.matchAll(/("([^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"').trim());
const [head, ...lines] = (await res.text()).trim().split(/\r?\n/).map(parse);
const shows = lines.map(l => Object.fromEntries(head.map((h, i) => [h, l[i]])))
  .filter(r => r.date.startsWith(YEAR)).sort((a, b) => a.date.localeCompare(b.date))
  .map(r => ({
    date: r.date, act: r.artist, state: r.state, priv: r.is_public.toLowerCase() !== 'true',
    venue: r.is_public.toLowerCase() === 'true' ? r.venue : 'Private event',
    city: r.city.replace(/^EL /, 'El '),
    // every 2026 show is in the western hemisphere; guards against a missing minus sign
    at: [+r.latitude, -Math.abs(+r.longitude)],
  }));

// ---- stats
const count = f => Object.entries(shows.reduce((o, s) => (o[f(s)] = (o[f(s)] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]);
const day = s => Date.parse(s.date) / 864e5, rad = Math.PI / 180;
const miles = (a, b) => 7917.6 * Math.asin(Math.sqrt(Math.sin((b[0] - a[0]) * rad / 2) ** 2 +
  Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin((b[1] - a[1]) * rad / 2) ** 2));
// A trip is home -> show(s) on consecutive days -> home, straight lines.
const trips = [];
shows.forEach((s, i) => i && day(s) - day(shows[i - 1]) === 1 ? trips.at(-1).push(s) : trips.push([s]));
const tripMiles = trips.map(t => ({ miles: [HOME, ...t.map(s => s.at), HOME].reduce((n, p, i, a) => i ? n + miles(a[i - 1], p) : 0, 0), states: t.map(s => s.state) }));
const far = shows.map(s => ({ ...s, miles: miles(HOME, s.at) })).sort((a, b) => b.miles - a.miles)[0];
const week = s => Math.floor((day(s) + 3) / 7); // Monday-based week index
const dow = s => new Date(s.date + 'T00:00Z').getUTCDay();

// ---- map
const us = require('us-atlas/states-10m.json');
const proj = geoAlbersUsa().fitWidth(1000, feature(us, us.objects.nation));
const path = geoPath(proj).digits(1);
const cities = count(s => s.city + ', ' + s.state).map(([name, n]) => {
  const s = shows.find(s => s.city + ', ' + s.state === name);
  return { name, n, xy: proj([s.at[1], s.at[0]]).map(Math.round) };
});

const DATA = {
  year: YEAR,
  // date and place only: the page source must not say more about private shows than the page does
  shows: shows.map(({ date, city, state }) => ({ date, city, state })),
  cities, far, trips: tripMiles,
  miles: Math.round(tripMiles.reduce((n, t) => n + t.miles, 0)),
  acts: count(s => s.act).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, n], i) => [i < 5 ? name : '', n]), // ties: alphabetical; only the top five are ever named
  states: count(s => s.state),
  months: Array.from({ length: 12 }, (_, m) => shows.filter(s => +s.date.slice(5, 7) === m + 1).length),
  days: Array.from({ length: 7 }, (_, d) => shows.filter(s => dow(s) === d).length),
  weeks: new Set(shows.map(week)).size,
  b2b: shows.filter((s, i) => i && day(s) - day(shows[i - 1]) === 1).length,
  map: { land: path(feature(us, us.objects.nation)), lines: path(mesh(us, us.objects.states, (a, b) => a !== b)), h: Math.ceil(path.bounds(feature(us, us.objects.nation))[1][1]) },
};
fs.writeFileSync(here + 'stats.json', JSON.stringify({ ...DATA, map: undefined }, null, 1));

// ---- assemble
const js = v => JSON.stringify(v).replace(/</g, '\\u003c');
const num = n => n.toLocaleString('en-US');
const fill = { YEAR, SUMMARY: `${DATA.shows.length} shows. ${DATA.cities.length} cities. ${num(DATA.miles)} miles.` };
const html = read('src/page.html').toString().replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k])
  .replace('/*CSS*/', () => read('src/style.css').toString()).replace('/*DATA*/', () => `const DATA=${js(DATA)};`)
  .replace('/*STORIES*/', () => read('src/stories.js').toString()).replace('/*VIEWER*/', () => read('src/viewer.js').toString());

fs.rmSync(OUT, { recursive: true, force: true }); // generated output only
fs.mkdirSync(OUT + 'png', { recursive: true });
fs.cpSync(here + 'assets', OUT, { recursive: true });
fs.writeFileSync(OUT + 'index.html', html);
fs.writeFileSync(SITE + 'index.html', read('src/latest.html').toString().replaceAll('{{YEAR}}', YEAR));

// ---- render each story at 1080x1920, plus the link preview image
const browser = await chromium.launch({ channel: 'chrome' });
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
let failed; tab.on('pageerror', e => { failed = e; });
await tab.goto(pathToFileURL(OUT + 'index.html').href + '#still');
await tab.waitForFunction(() => window.READY);
const loaded = () => tab.evaluate(() => Promise.all([...document.querySelectorAll('image')].map(i => Object.assign(new Image(), { src: i.getAttribute('href') }).decode())));
const files = await tab.evaluate(() => STORIES.map((_, i) => fileName(i)));
for (const [i, f] of files.entries()) {
  await tab.evaluate(i => show(i), i);
  await loaded();
  await tab.screenshot({ path: `${OUT}png/${f}` });
}
await tab.evaluate(() => removeEventListener('resize', fit));
await tab.setViewportSize({ width: 1200, height: 630 });
await tab.evaluate(() => { document.body.innerHTML = preview(); });
await loaded();
await tab.screenshot({ path: OUT + 'og.jpg', type: 'jpeg', quality: 88 });
await browser.close();
if (failed) throw failed;
console.log(`${shows.length} shows, ${DATA.cities.length} cities, ${num(DATA.miles)} mi, ${files.length} stories -> docs/wrapped/${YEAR}/`);
