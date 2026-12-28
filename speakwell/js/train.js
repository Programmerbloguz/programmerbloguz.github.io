// The train on the front page: a coach for every skill in its own colour, windows light up with the minutes done today.
// It rolls for real: wheels turn by exactly the distance the track moves, the rods follow the wheels.
import { P as ICON } from './art.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const G = 190, R = 128, K = .62, W = 706; // the engine is drawn at its own scale K with the rail at G; on the page the rail is at R
const spokes = (r, n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `<path class="ln" d="M0 0L${((r - 5) * Math.cos(a)).toFixed(1)} ${((r - 5) * Math.sin(a)).toFixed(1)}"/>`; }).join('');
const wheel = (x, r, n) => `<g transform="translate(${x} ${G - r})"><circle r="${r - 1}" class="bd"/><g class="sp" data-r="${r * K}">${spokes(r, n)}</g><circle r="4" class="fl"/></g>`;
const small = x => `<g transform="translate(${x} ${R - 9})"><circle r="8" class="hub"/><g class="sp" data-r="9"><path class="sp1" d="M-6 0H6M0-6V6"/></g></g>`;
export function html(list) {
  const coach = (c, i) => { const x = 172 + i * 90, v = Math.max(0, Math.min(1, c.v)), y = R - 82; return `<a href="${c.h}" class="${c.k}" aria-label="${esc(c.t)}: ${c.m}"><g class="car1" style="--c:var(--k)"><path class="rail" d="M${x - 9} ${R - 22}h9"/><rect class="cb" x="${x}" y="${y}" width="80" height="66" rx="15"/><svg x="${x + 25}" y="${y + 7}" width="30" height="30" viewBox="0 0 24 24"><path class="ci" d="${ICON[c.i]}"/></svg>${[0, 1, 2, 3].map(k => { const f = Math.max(0, Math.min(1, v * 4 - k)); return `<rect class="w0" x="${x + 9 + k * 16}" y="${y + 43}" width="13" height="13" rx="4"/>${f ? `<rect class="w1" x="${x + 9 + k * 16}" y="${y + 43}" width="${13 * f}" height="13" rx="${Math.min(4, 6 * f)}"/>` : ''}`; }).join('')}${small(x + 20)}${small(x + 60)}</g><rect x="${x}" y="${R}" width="80" height="46" fill="none" pointer-events="all"/><text x="${x + 40}" y="${R + 34}">${c.m}</text><text x="${x + 40}" y="${R + 53}" class="sub">${esc(c.t)}</text></a>`; };
  return `<div class="train" role="group" aria-label="Bugun har ko'nikmaga necha daqiqa"><svg viewBox="0 0 ${W} 186"><g class="ties"></g><path class="rail" d="M-600 ${R}H1600"/><g transform="translate(4 ${R - G * K}) scale(${K})"><g class="puffs"></g>
<g class="loco"><path class="fl" d="M28 ${G - 38}L10 ${G - 8}h34z"/><path class="fl" d="M56 ${G - 96}v-34l-7-10h32l-7 10v34z"/><path class="ac" d="M112 ${G - 96}q0-24 13-24t13 24z"/><path class="ln" d="M154 ${G - 98}v-14h8v14"/><path class="bd" d="M40 ${G - 42}V${G - 88}q0-10 10-10H176v56z"/><path class="ln" d="M92 ${G - 98}v56M138 ${G - 98}v56"/><circle class="bd" cx="38" cy="${G - 70}" r="17"/><circle class="ac" cx="38" cy="${G - 70}" r="8"/><path class="bd" d="M176 ${G - 30}V${G - 128}h66v98z"/><path class="ac" d="M166 ${G - 138}h86v11h-86z"/><rect class="wn" x="187" y="${G - 114}" width="44" height="32" rx="6"/><path class="fl" d="M34 ${G - 42}h208v8H34z"/>
<rect class="bd" x="40" y="${G - 37}" width="30" height="18" rx="4"/>${wheel(54, 13, 4)}${wheel(100, 27, 8)}${wheel(158, 27, 8)}${wheel(214, 16, 6)}<path class="al rod"/><path class="al con"/><path class="ln pis"/><circle class="fl pin"/><circle class="fl pin"/></g></g>
${list.map(coach).join('')}</svg></div>`;
}
export function start(root) {
  const box = root.querySelector('.train'); if (!box) return; const svg = box.firstElementChild, q = s => [...svg.querySelectorAll(s)], sp = q('.sp').map(w => [w, +w.dataset.r]), ties = svg.querySelector('.ties'), rod = svg.querySelector('.rod'), con = svg.querySelector('.con'), pis = svg.querySelector('.pis'), pins = q('.pin'), puffs = svg.querySelector('.puffs'), loco = svg.querySelector('.loco'), cars = q('.car1');
  ties.innerHTML = Array.from({ length: 96 }, (_, i) => `<path class="tie" d="M${i * 22 - 640} ${R + 6}h9"/>`).join('');
  let d = 0, v = 0, run = false, last = 0, steam = 0, tilt = 0; const smoke = [];
  const put = () => {
    ties.setAttribute('transform', `translate(${((d % 22) + 22) % 22} 0)`); for (const [e, r] of sp) e.setAttribute('transform', `rotate(${(-d / r * 57.2958).toFixed(2)})`);
    const a = -d / (27 * K), x = 15 * Math.cos(a), y = 15 * Math.sin(a), px = 100 + x, py = G - 27 + y, hx = px - Math.sqrt(38 * 38 - y * y); rod.setAttribute('d', `M${px} ${py}H${158 + x}`); con.setAttribute('d', `M${px} ${py}L${hx} ${G - 27}`); pis.setAttribute('d', `M${hx} ${G - 27}H66`); pins[0].setAttribute('transform', `translate(${px} ${py})`); pins[1].setAttribute('transform', `translate(${158 + x} ${py})`);
    const k = Math.min(1, Math.abs(v) / 260); loco.setAttribute('transform', `translate(${-tilt} ${Math.sin(d / 13) * 1.2 * k})`); cars.forEach((c, i) => c.setAttribute('transform', `translate(${-tilt * .6 * (1 - (i + 1) / 9)} ${Math.sin(d / 17 + i * 1.7) * 1.1 * k})`));
  };
  pins.forEach(p => p.setAttribute('r', 4)); put(); if (calm.matches) return;
  const puff = () => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('class', 'puff'); puffs.append(c); smoke.push({ c, x: 65 - tilt, y: G - 146, t: 0, s: Math.random() * 6 - 3 }); };
  const f = n => {
    if (!box.isConnected) return; const dt = Math.min(.04, (n - last) / 1000 || .016); last = n; v *= Math.exp(-dt * 1.5); d += v * dt; tilt += (Math.max(-7, Math.min(7, v * .03)) - tilt) * Math.min(1, dt * 5);
    steam += Math.abs(v) * dt; if (steam > 26 && smoke.length < 14) { steam = 0; puff(); } for (let i = smoke.length; i--;) { const s = smoke[i]; s.t += dt * .75; s.x += dt * (34 + v * .4); s.y -= dt * 30 * (1 - s.t * .6); s.c.setAttribute('cx', s.x); s.c.setAttribute('cy', s.y + s.s); s.c.setAttribute('r', 5 + s.t * 15); s.c.style.opacity = Math.max(0, 1 - s.t); if (s.t >= 1) { s.c.remove(); smoke.splice(i, 1); } }
    put(); if (Math.abs(v) > 1.5 || smoke.length) requestAnimationFrame(f); else run = false; };
  const push = x => { v = Math.max(-520, Math.min(520, v + x)); if (!run) { run = true; last = performance.now(); requestAnimationFrame(f); } };
  // A pointer or a finger pushes the train: to the left it goes forward, to the right it backs up. Scrolling the page rolls it too.
  let tx = null; box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') push(-e.movementX * 3.4); else { if (tx !== null) push(-(e.clientX - tx) * 5); tx = e.clientX; } }, { passive: true }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(k, () => tx = null);
  let sy = scrollY; const onS = () => { if (!box.isConnected) return removeEventListener('scroll', onS); const k = scrollY - sy; sy = scrollY; push(k * .9); }; addEventListener('scroll', onS, { passive: true });
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); push(420); } }, { threshold: .4 }); io.observe(box);
}
