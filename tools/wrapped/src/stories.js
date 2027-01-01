/* SPDX-License-Identifier: MIT · © 2026 Marcus Maldonado · https://marcus.band */
// Each story draws itself from DATA. Coordinates are story pixels (1080 x 1920).
// Copy and key figures stay between y=220 and y=1670, clear of Instagram's own UI.
const C = { bone: '#F4F2EE', ink: '#0A0A0A', brass: '#C8A96E', red: '#FF4A26', teal: '#12B5B0', blue: '#2438E0', pink: '#FFB0CF', sun: '#FFC42E' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = n => Math.round(n).toLocaleString('en-US');
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const nice = d => `${MONTHS[+d.slice(5, 7) - 1]}\u00a0${+d.slice(8)}`;
const BUSY = DATA.months.indexOf(Math.max(...DATA.months));

// Anton set into an exact box: give a width, a height, or both to stretch it.
const pen = document.createElement('canvas').getContext('2d');
function box(text) {
  pen.font = '200px Anton';
  const m = pen.measureText(text), cap = pen.measureText('H').actualBoundingBoxAscent;
  return { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, cap };
}
function T(text, { x, y, w, h, fill = C.ink, right, attr = '' }) {
  const b = box(text), sx = w ? w / b.w : h / b.cap, sy = h ? h / b.cap : sx;
  const left = right ? x - b.w * sx : x;
  return `<g ${attr}><text transform="translate(${left + b.l * sx} ${y + b.cap * sy}) scale(${sx} ${sy})" font-family="Anton" font-size="200" fill="${fill}">${esc(text)}</text></g>`;
}
const PICK = 'M0 56C-9 56-46 -2-46 -28C-46 -48-24 -54 0 -54C24 -54 46 -48 46 -28C46 -2 9 56 0 56Z';
const pick = (x, y, k, fill, attr = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="${PICK}" fill="${fill}" ${attr}/></g>`;
const RINGS = [[15, '#E23616'], [13.1, '#B82418'], [11.3, '#7A1230'], [9.6, C.ink]];
const svg = s => `<svg viewBox="0 0 1080 1920" width="1080" height="1920" aria-hidden="true">${s}</svg>`;
const sig = (c = C.ink) => `<div class="sig" style="color:${c}"><b>MM</b><span>marcus.band</span></div>`;
const story = (bg, ink, art, html, label) => `<section class="story" aria-label="${esc(label)}" style="background:${bg};color:${ink}">${svg(art)}${html}${sig(ink)}</section>`;
const p = (top, text, style = '', cls = '') => `<p class="${cls} rise" style="top:${top}px;--d:350;${style}">${text}</p>`;

const STORIES = [
  { id: 'cover', draw() {
    return story(C.red, C.ink,
      `<defs><clipPath id="cp"><path transform="translate(540 690) scale(8.3)" d="${PICK}"/></clipPath></defs>` +
      RINGS.map(([k, c], i) => pick(540, 690, k, c, `class="grow" style="--d:${i * 90}"`)).join('') +
      `<g class="fade" style="--d:420"><image href="cover.jpg" clip-path="url(#cp)" x="45" y="125" width="950" height="1424"/></g>` +
      T(DATA.year, { x: 72, y: 1180, h: 190, fill: C.bone, attr: 'class="rise" style="--d:500"' }) +
      T('WRAPPED', { x: 72, y: 1400, w: 936, h: 250, fill: C.bone, attr: 'class="rise" style="--d:600"' }),
      '', `Marcus Maldonado, ${DATA.year} wrapped`);
  } },

  { id: 'shows', draw() {
    const n = String(DATA.shows.length), tones = [C.blue, C.pink, C.red, C.sun, C.ink];
    return story(C.teal, C.ink,
      tones.map((c, i) => T(n, { x: 72, y: 230 + i * 84, w: 936, h: 640, fill: c, attr: `class="rise" style="--d:${i * 80}"` })).join(''),
      p(1290, `shows in ${DATA.year}.`, 'font-size:92px;line-height:1;letter-spacing:-.035em') +
      p(1430, `That’s about one ${Math.round(365 / DATA.shows.length) === 7 ? 'a week' : `every ${Math.round(365 / DATA.shows.length)} days`}, spread across ${DATA.weeks} different weeks.`), `${n} shows in ${DATA.year}`);
  } },

  { id: 'cities', draw() {
    const top = 850, at = n => DATA.cities.find(c => c.name === n);
    const tag = (n, label, dx, dy, a = 'start') => { const c = at(n); return c ? `<text x="${c.xy[0] + dx}" y="${c.xy[1] + dy}" text-anchor="${a}">${label}</text>` : ''; };
    const others = DATA.states.filter(s => s[0] !== 'DC').length, dc = DATA.states.some(s => s[0] === 'DC');
    return story(C.blue, C.bone,
      T(String(DATA.cities.length), { x: 72, y: 230, h: 400, w: 440, fill: C.sun, attr: 'class="rise"' }) +
      T('CITIES', { x: 548, y: 230, w: 460, h: 400, fill: C.sun, attr: 'class="rise" style="--d:80"' }) +
      `<g transform="translate(40 ${top})"><path d="${DATA.map.land}" fill="#3D52FF"/><path d="${DATA.map.lines}" fill="none" stroke="${C.blue}" stroke-width="2.5"/>` +
      [...DATA.cities].sort((a, b) => b.n - a.n).map((c, i) => `<circle class="grow" style="--d:${300 + i * 25}" cx="${c.xy[0]}" cy="${c.xy[1]}" r="${8 * Math.sqrt(c.n)}" fill="${i ? C.bone : C.red}" stroke="${C.blue}" stroke-width="2"/>`).join('') +
      `<g font-family="Inter" font-weight="600" font-size="28" fill="${C.bone}">` +
      tag('Boston, MA', 'Boston', -16, 8, 'end') + tag('Washington, DC', 'D.C.', -16, 4, 'end') + tag('Nashville, TN', 'Nashville', 0, -18, 'middle') +
      tag('El Paso, TX', 'El Paso', -14, -16, 'end') + tag('Fairbanks, AK', 'Fairbanks', 14, -10) + tag('Anchorage, AK', 'Anchorage', 16, 16) +
      tag('Dallas, TX', 'Dallas', -34, -20, 'end') + `</g></g>`,
      p(690, `across ${others} states${dc ? ' and D.C.' : ''}`, 'font-size:64px;line-height:1.1') +
      p(1510, `${DATA.states[0][1]} of the ${DATA.shows.length} shows were in Texas. ${esc(DATA.cities[0].name.split(',')[0])} got me ${WORDS[DATA.cities[0].n]} times.`), `${DATA.cities.length} cities`);
  } },

  { id: 'miles', draw() {
    const lap = DATA.miles / 24901, cx = 540, cy = 1165, r = 365, ak = DATA.trips.find(t => t.states.includes('AK'));
    const arc = (a, b, rr = r) => { const q = t => [cx + rr * Math.sin(t * 2 * Math.PI), cy - rr * Math.cos(t * 2 * Math.PI)].map(v => v.toFixed(1)).join(' '); return `M${q(a)}A${rr} ${rr} 0 ${b - a > .5 ? 1 : 0} 1 ${q(b)}`; };
    let a = 0;
    const legs = DATA.trips.map((t, i) => {
      const b = a + t.miles / 24901, d = arc(a, Math.max(a + .0006, b - .0025)), on = t === ak;
      a = b; return t.miles < 60 ? '' : `<path class="fade" style="--d:${200 + i * 28}" d="${d}" fill="none" stroke="${on ? C.red : C.ink}" stroke-width="84"/>`;
    }).join('');
    const g = 284, globe = [0, 100, 200].map(x => `<ellipse cx="${cx}" cy="${cy}" rx="${x}" ry="${g}"/>`).join('') + [-170, -58, 58, 170].map(y => { const w = Math.sqrt(g * g - y * y); return `<path d="M${cx - w} ${cy + y}H${cx + w}"/>`; }).join('');
    return story(C.sun, C.ink,
      T(num(DATA.miles), { x: 72, y: 230, w: 936, h: 300, attr: 'class="rise"' }) +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E5A800" stroke-width="84"/>` + legs +
      `<circle cx="${cx}" cy="${cy}" r="${g}" fill="${C.teal}"/><g fill="none" stroke="${C.sun}" stroke-width="6">${globe}</g>`,
      p(600, `miles. ${lap < 1 ? `That’s ${Math.round(lap * 100)}% of a lap around the Earth.` : `That’s ${lap.toFixed(1)} laps around the Earth.`}`, 'font-size:56px;line-height:1.15') +
      p(1604, `Each block is a trip. The red one is Alaska. Straight-line estimate, out and back from Dallas.`, 'font-size:28px;', 's'), `${num(DATA.miles)} miles`);
  } },

  { id: 'farthest', draw() {
    const f = DATA.far, next = DATA.shows[DATA.shows.findIndex(s => s.date === f.date) + 1];
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const curtain = (y, amp, len, id, n, ph) => Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1), x = -60 + t * 1200, b = y + amp * Math.sin(t * 5.2 + ph) + amp * .4 * Math.sin(t * 11 + ph * 2), h = len * (.7 + .5 * Math.sin(t * 17 + ph) ** 2);
      return `<rect x="${x.toFixed(1)}" y="${(b - h).toFixed(1)}" width="${(1200 / n * .62).toFixed(1)}" height="${h.toFixed(1)}" fill="url(#${id})"/>`; }).join('');
    const tree = (x, y, h, c) => { let d = ''; for (let i = 0; i < 5; i++) { const w = h * (.09 + i * .055), ty = y - h + i * h * .17; d += `M${x} ${ty}L${x + w} ${ty + h * .3}Q${x} ${ty + h * .24} ${x - w} ${ty + h * .3}Z`; } return `<path d="${d}M${x - h * .02} ${y - h * .1}h${h * .04}v${h * .14}h${-h * .04}z" fill="${c}"/>`; };
    const row = (n, y, h, c) => Array.from({ length: n }, (_, i) => tree(-20 + i * 1120 / (n - 1) + rnd() * 40 - 20, y + rnd() * 24, h * (.65 + rnd() * .6), c)).join('');
    const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}" stop-opacity="0"/><stop offset=".62" stop-color="${a}" stop-opacity=".55"/><stop offset=".94" stop-color="${b}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></linearGradient>`;
    return story('#08142E', C.bone,
      `<defs>${grad('a1', '#FF7DB4', '#35E0B4')}${grad('a2', '#2C6BFF', '#8BF5C6')}<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060D22"/><stop offset="1" stop-color="#12506A"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#sky)"/>` +
      Array.from({ length: 70 }, () => `<circle cx="${(rnd() * 1080).toFixed()}" cy="${(rnd() * 1100).toFixed()}" r="${(1 + rnd() * 2.4).toFixed(1)}" fill="${C.bone}" opacity=".8"/>`).join('') +
      `<g class="sway">${curtain(1030, 80, 380, 'a2', 90, 1.1)}</g><g class="sway" style="animation-duration:7s">${curtain(1190, 60, 430, 'a1', 104, 3.4)}</g>` +
      row(15, 1420, 230, '#0E3A50') + `<path d="M0 1400Q300 1350 620 1400T1080 1380V1920H0Z" fill="#0E3A50"/>` + row(9, 1470, 330, '#071A2A') + `<path d="M0 1450Q420 1390 760 1460Q930 1492 1080 1450V1920H0Z" fill="${C.bone}"/>` +
      T(f.city.toUpperCase(), { x: 72, y: 340, w: 936, h: 300, fill: C.bone, attr: 'class="rise"' }),
      p(240, `My farthest stage was`, 'font-size:56px;line-height:1') +
      p(672, `${esc({ AK: 'Alaska' }[f.state] || f.state)}. ${num(f.miles)} miles from Dallas.`, 'font-size:56px;line-height:1.1') +
      p(1510, `${esc(f.venue)} with ${esc(f.act)}, ${nice(f.date)}. ${next && Date.parse(next.date) - Date.parse(f.date) === 864e5 ? `${esc(next.city)} came the next night.` : ''}`, `color:${C.ink}`), `Farthest show: ${f.city}`)
      .replace(`class="sig" style="color:${C.bone}"`, `class="sig" style="color:${C.ink}"`);
  } },

  { id: 'acts', draw() {
    const top = 5, solo = DATA.acts.slice(top), rows = [...DATA.acts.slice(0, top).map(([n, c]) => [n, c]), [`+ ${solo.length} more`, solo.reduce((n, a) => n + a[1], 0)]];
    const look = [[C.red, C.ink], [C.brass, C.ink], [C.pink, C.ink], [C.teal, C.ink], [C.blue, C.bone], [C.ink, C.bone]];
    // band height = number of shows
    const y0 = 500, unit = (1690 - y0) / DATA.shows.length; let y = y0;
    const bands = rows.map(([name, n], i) => {
      const h = n * unit, t = Math.min(h * .62, 150), [bg, fg] = look[i], yy = y; y += h;
      const big = i === 0, ty = big ? yy + h - 190 : yy + (h - t) / 2, th = big ? 150 : t;
      return `<g class="wide" style="--d:${i * 90}"><rect x="0" y="${yy}" width="1080" height="${h + 1}" fill="${bg}"/>${big ? `<image href="acts.jpg" x="0" y="${yy - 90}" width="1080" height="1440" clip-path="url(#band)" style="mix-blend-mode:multiply"/>` : ''}</g>` +
        T(name.toUpperCase(), { x: 72, y: ty, h: th, fill: big ? C.bone : fg, attr: `class="fade" style="--d:${300 + i * 90}"` }) +
        (i < top ? T(String(n), { x: 1008, y: ty, h: th, right: true, fill: big ? C.bone : fg, attr: `class="fade" style="--d:${300 + i * 90}"` }) : '') +
        (big ? `<text class="fade" style="--d:300" x="1008" y="${ty - 22}" text-anchor="end" font-family="Inter" font-weight="600" font-size="38" fill="${C.bone}">shows</text>` : '');
    }).join('');
    return story(C.bone, C.ink, `<defs><clipPath id="band"><rect y="${y0}" width="1080" height="${rows[0][1] * unit}"/></clipPath></defs><rect y="${y - 2}" width="1080" height="${1922 - y}" fill="${C.ink}"/>` + bands +
      T(`${DATA.acts.length} ACTS`, { x: 72, y: 230, h: 170, w: 496, attr: 'class="rise"' }), p(238, 'One guitarist.<br>A whole lot of<br>songs to learn.', 'left:610px;width:398px;font-size:46px'), `${DATA.acts.length} acts`)
      .replace(`class="sig" style="color:${C.ink}"`, `class="sig" style="color:${C.bone}"`);
  } },

  { id: 'months', draw() {
    // A guitar neck: one fret per month, with real fret spacing, one dot per show.
    const x0 = 250, x1 = 1080, top = 560, len = 1100 / .5, fret = n => top + len * (1 - 2 ** (-n / 12));
    const mid = n => (fret(n) + fret(n + 1)) / 2, step = (x1 - x0) / 7;
    return story(C.pink, C.ink,
      T(MONTHS[BUSY].toUpperCase(), { x: 72, y: 230, h: 230, w: 400, fill: C.red, attr: 'class="rise"' }) +
      `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${1920 - top}" fill="#2A1712"/><rect x="${x0}" y="${top - 22}" width="${x1 - x0}" height="24" fill="${C.bone}"/>` +
      `<rect x="${x0}" y="${fret(BUSY)}" width="${x1 - x0}" height="${fret(BUSY + 1) - fret(BUSY)}" fill="${C.red}"/>` +
      Array.from({ length: 13 }, (_, i) => `<rect x="${x0}" y="${fret(i + 1) - 4}" width="${x1 - x0}" height="8" fill="${C.brass}"/>`).join('') +
      Array.from({ length: 6 }, (_, i) => `<path d="M${x0 + step * (i + 1)} ${top - 22}V1920" stroke="${C.bone}" stroke-opacity=".38" stroke-width="${7 - i}"/>`).join('') +
      DATA.months.map((n, m) => `<text x="210" y="${mid(m) + 15}" text-anchor="end" font-family="Inter" font-weight="${m === BUSY ? 700 : 600}" font-size="42" fill="${C.ink}">${MONTHS[m].slice(0, 3)}</text>` +
        Array.from({ length: n }, (_, i) => `<circle class="grow" style="--d:${150 + m * 50 + i * 40}" cx="${x0 + step * (i + .5)}" cy="${mid(m)}" r="27" fill="${m === BUSY ? C.sun : C.bone}"/>`).join('')).join(''),
      p(236, `was my busiest month, with ${WORDS[DATA.months[BUSY]]} shows.`, 'left:510px;width:500px;font-size:60px;line-height:1.2'), `Busiest month: ${MONTHS[BUSY]}`)
      .replace('<span>', `<span style="color:${C.bone}">`);
  } },

  { id: 'every-show', draw() {
    const half = Math.ceil(DATA.shows.length / 2), y0 = 550, rh = Math.min(49, 1110 / half);
    const line = (s, i) => { const x = i < half ? 130 : 584, y = y0 + (i % half) * rh;
      const name = `${s.city}, ${s.state}`.toUpperCase(), natural = box(name).w * 30 / box(name).cap, w = Math.min(natural, 300);
      return `<text x="${x}" y="${y + 27}" font-family="JetBrains Mono" font-weight="500" font-size="25" fill="${C.brass}">${s.date.slice(5).replace('-', '.')}</text>` + T(name, { x: x + 92, y, h: 30, w, fill: C.bone }); };
    return story(C.brass, C.ink,
      // the back of a tour tee
      `<path d="M330 150C400 205 680 205 750 150L900 196C1010 236 1060 330 1130 560L1130 800L1022 760L1010 1700C860 1730 220 1730 70 1700L58 760L-50 800V560C20 330 70 236 180 196Z" fill="#141414"/>` +
      `<path d="M330 150C400 205 680 205 750 150L778 160C700 240 380 240 302 160Z" fill="#2B2B2B"/><path d="M58 760C66 620 74 520 100 420M1022 760C1014 620 1006 520 980 420" fill="none" stroke="#2F2F2F" stroke-width="5"/>` +
      T(`EVERY SHOW OF ${DATA.year}`, { x: 130, y: 330, w: 820, h: 150, fill: C.bone, attr: 'class="rise"' }) +
      `<g class="fade" style="--d:300">${DATA.shows.map(line).join('')}</g>`, '', `Every show of ${DATA.year}`)
      .replace('class="sig" style="', 'class="sig" style="top:1752px;');
  } },

  { id: 'summary', draw() {
    const label = (x, y, t) => `<text x="${x}" y="${y}" font-family="Inter" font-weight="600" font-size="32" fill="${C.ink}">${esc(t)}</text>`;
    const up = (i, s) => `<g class="rise" style="--d:${300 + i * 70}">${s}</g>`;
    const facts = [['Busiest month', MONTHS[BUSY]], ['Most-played night', DAYS[DATA.days.indexOf(Math.max(...DATA.days))]], ['Farthest stage', DATA.far.city]];
    const stats = [[DATA.shows.length, 'shows', 72], [DATA.cities.length, 'cities', 344], [num(DATA.miles), 'miles', 616]];
    return story(C.red, C.ink,
      `<defs><clipPath id="sq"><rect x="230" y="270" width="620" height="620"/></clipPath></defs>` +
      [[C.ink, 75], [C.sun, 50], [C.pink, 25]].map(([c, o], i) => `<rect class="grow" style="--d:${i * 80}" x="${230 - o}" y="${270 - o}" width="${620 + 2 * o}" height="${620 + 2 * o}" fill="${c}"/>`).join('') +
      `<image class="fade" style="--d:260" href="summary.jpg" x="190" y="190" width="700" height="969" clip-path="url(#sq)"/>` +
      stats.map(([n, l, x], i) => up(i, T(String(n), { x, y: 1014, h: 132, w: x === 616 ? 392 : 184, fill: C.bone }) + label(x, 1196, l))).join('') +
      up(3, label(72, 1292, 'Top acts') + DATA.acts.slice(0, 5).map(([n], i) => T(n.toUpperCase(), { x: 72, y: 1318 + i * 66, h: 46 })).join('')) +
      up(4, facts.map(([l, v], i) => label(616, 1292 + i * 128, l) + T(v.toUpperCase(), { x: 616, y: 1310 + i * 128, h: 54 })).join('')),
      '', `${DATA.year} summary`);
  } },
];

// 1200 x 630 image for link previews; only build.mjs uses it
const preview = () => `<svg viewBox="0 0 1200 630" width="1200" height="630" style="display:block;background:${C.red}"><defs><clipPath id="og"><path transform="translate(880 310) scale(5)" d="${PICK}"/></clipPath></defs>` +
  RINGS.map(([k, c]) => pick(880, 310, k * .6, c)).join('') + `<image href="cover.jpg" clip-path="url(#og)" x="582" y="-30" width="572" height="857"/>` +
  T(DATA.year, { x: 64, y: 130, h: 150, fill: C.bone }) + T('WRAPPED', { x: 64, y: 306, w: 520, h: 150, fill: C.bone }) +
  `<text x="64" y="540" font-family="Inter" font-weight="600" font-size="36" fill="${C.ink}">Marcus Maldonado</text></svg>`;
