/* SPDX-License-Identifier: MIT · © 2026 Marcus Maldonado · https://marcus.band */
const $ = id => document.getElementById(id), still = location.hash === '#still', touch = matchMedia('(pointer:coarse)').matches;
let at = 0;
document.documentElement.classList.toggle('still', still);
$('bars').innerHTML = STORIES.map(() => '<i></i>').join('');

function show(i) {
  at = Math.max(0, Math.min(STORIES.length - 1, i));
  $('stage').innerHTML = STORIES[at].draw();
  [...$('bars').children].forEach((b, n) => b.classList.toggle('on', n <= at));
  $('count').textContent = `${at + 1} of ${STORIES.length}`;
  // Phones only allow sharing right after a tap, so have the image ready before it.
  if (touch && !still) png(at).catch(() => {});
  $('prev').disabled = at === 0; $('next').disabled = at === STORIES.length - 1;
}
function fit() {
  const room = still ? 0 : 12 * 4 + 3 + 46 + 8;
  const k = Math.min(innerWidth / 1080, (innerHeight - room) / 1920);
  $('stage').style.transform = `scale(${k})`;
  $('frame').style.width = $('bars').style.width = $('foot').style.width = 1080 * k + 'px';
  $('frame').style.height = 1920 * k + 'px';
}
const fileName = i => `marcus-${DATA.year}-${String(i + 1).padStart(2, '0')}-${STORIES[i].id}.png`;
const pngs = [];
function png(i) {
  return pngs[i] ??= fetch('png/' + fileName(i)).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then(b => new File([b], fileName(i), { type: 'image/png' })).catch(e => { pngs[i] = null; throw e; });
}
async function save() {
  const label = $('save').textContent;
  try {
    const file = await png(at);
    // On a phone the share sheet offers "Save Image" and Instagram directly.
    if (touch && navigator.canShare?.({ files: [file] })) {
      try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  } catch {
    $('save').textContent = 'Failed, try again';
    setTimeout(() => { $('save').textContent = label; }, 2500);
  }
}
$('prev').onclick = () => show(at - 1);
$('next').onclick = () => show(at + 1);
$('save').onclick = save;
addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (step) { document.activeElement?.blur(); show(at + step); }
});
addEventListener('resize', fit);
fit();
Promise.all(['400 200px Anton', '600 50px Inter', '500 26px "JetBrains Mono"'].map(f => document.fonts.load(f)))
  .then(() => { show(0); window.READY = true; for (const f of ['acts', 'summary']) new Image().src = f + '.jpg'; });
