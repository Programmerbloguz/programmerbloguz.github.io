// Eight games on one railway. Each trains one thing, and the words change every time.
import * as Snd from './sound.js';
import { BANK } from '../data/bank.js';
import { lang } from './i18n.js';
import { GAMES, PAIRS2 } from '../data/games.js';
import { World } from './world.js';
import { S, save, addErrors } from './store.js';
import { $, esc, shuffle, today, mmss, norm } from './util.js';
import { icon } from './art.js';
import * as G from './games.js';
import * as V from './voice.js';
let app = null, world = null, alive = 0; export const setup = o => app = o;
const best = id => S.lab['g-' + id]?.best || 0;
const KIND = { speaking: 'Gapirish', listening: 'Tinglash', vocabulary: "So'z boyligi", grammar: 'Grammatika', reading: "O'qish" };
const card = g => `<a class="gcard ${g.id}" href="#oyin-${g.id}"><span>${KIND[g.s]}</span><b>${esc(g.t)}</b><small>${esc(g.d)}</small>${best(g.id) ? `<em>Rekord ${Math.round(best(g.id) * 100)}%</em>` : ''}</a>`;
let ear = null; export function leave() { alive++; ear?.close(); ear = null; world?.stop?.(); world = null; ac?.close?.().catch(() => { }); ac = null; document.documentElement.classList.remove('playing3d'); }
/* small sounds made on the spot */
let ac = null; const tone = (f, at = 0, d = .5, v = .07, type = 'triangle') => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
const chime = () => Snd.good(), thud = () => Snd.miss(), whistle = () => [523, 622, 784].forEach(f => tone(f, 0, .9, .035, 'sawtooth'));
const words = n => G.mix(n);

export function vGames(main) {
  main.innerHTML = `<div class="page wide"><a class="back" href="#mashq">${icon('back')}Mashqlar</a><h1>O'yinlar</h1><p class="lead">Har biri bitta ko'nikmani o'stiradi. So'zlar har safar yangi: 36 mavzu va darslaringizdan.</p><div class="games">${GAMES.map(g => card(g)).join('')}</div></div>`;
}
export function vGame(main, id) {
  const g = GAMES.find(x => x.id === id); if (!g) return vGames(main); leave(); const me = alive;
  document.documentElement.classList.add('playing3d');
  main.innerHTML = `<div class="g3"><div class="stage"></div><div class="gtop"><a href="#oyin" aria-label="Chiqish">${icon('back')}</a><progress max="1" value="0" aria-label="Yo'l"></progress><output></output></div><div class="gask" aria-live="polite"></div><div class="gdo"><div class="gintro"><h1>${esc(g.t)}</h1><ol class="steps">${g.how.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ol><button class="big" data-play>Jo'nadik</button></div></div></div>`;
  const cfg = { strelka: { view: 'lanes', coaches: 0 }, koprik: { view: 'bridge', valley: true, coaches: 3 }, signal: { view: 'gate', coaches: 2 }, tolxtama: { view: 'side', coaches: 3 }, perron: { view: 'lanes', coaches: 0 }, vagon: { view: 'yard', yard: true }, yuk: { view: 'yard', yard: true }, tunnel: { view: 'tunnel', coaches: 0 } }[id];
  const w = world = new World($('.stage'), cfg); if (!cfg.valley && !cfg.yard) w.want = 5;
  const ui = { ask: h => { const a = $('.gask'); a.innerHTML = h; a.firstElementChild?.animate?.([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); }, act: h => { $('.gdo').innerHTML = h; }, bar: (v, t) => { $('.gtop progress').value = v; $('.gtop output').textContent = t; }, ok: () => alive === me && !!$('.g3'), tap: sel => new Promise(r => document.querySelectorAll('.gdo ' + sel).forEach(b => b.onclick = () => r(b))) };
  const end = (score, big, note, missed = [], extra = '') => {
    if (!ui.ok()) return; app.score('g-' + g.id, score); whistle(); ui.ask(''); ui.bar(1, '');
    ui.act(`<div class="gintro"><p class="score">${big}</p><p>${note}</p>${missed.length ? `<p class="hint">Yana qaytadi: <b lang="en">${missed.map(esc).join(', ')}</b></p>` : ''}${extra}<div class="row"><button class="big" data-play>Yana</button><a class="line" href="#oyin">Boshqa o'yin</a></div></div>`); $('[data-play]').onclick = () => vGame(main, id);
  };
  $('[data-play]').onclick = () => { try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { } whistle(); ui.act(''); ({ strelka, koprik, signal, tolxtama, perron, vagon, yuk, tunnel })[id](w, ui, end); };
}
/* ---- hear a word, steer to its meaning ---- */
async function strelka(w, ui, end) {
  const list = words(10), missed = new Set(); let good = 0, run = 0, top = 0;
  for (let i = 0; i < list.length; i++) {
    const x = list[i], again = x.again, opts = shuffle([x.w[2], ...G.others(x, 2, y => y.w[2])]), right = opts.indexOf(x.w[2]), whole = run >= 3 && !again;
    ui.bar(i / list.length, run > 1 ? `${run} ketma-ket` : `${i + 1}/${list.length}`);
    ui.ask(`<div><button class="gear" aria-label="Qayta eshitish">${icon('play')}</button><p>${whole ? "Endi butun gap. Asosiy so'zni toping" : "Eshiting va yo'lni tanlang"}</p></div>`); $('.gear').onclick = () => G.say(x, whole);
    ui.act(`<div class="lanes" translate="no">${opts.map((o, n) => `<button data-n="${n}">${esc(o)}</button>`).join('')}</div>`);
    const j = w.junction(opts, 7); setTimeout(() => ui.ok() && G.say(x, whole), 250);
    const b = await ui.tap('.lanes button'); if (!ui.ok()) return; const ok = +b.dataset.n === right; document.querySelectorAll('.lanes button').forEach((y, n) => { y.disabled = true; y.classList.toggle('yes', n === right); if (n === +b.dataset.n && !ok) y.classList.add('bad'); });
    const pass = j.choose(+b.dataset.n); j.mark(ok, right); ok ? chime() : thud(); if (!again) { G.grade(x, ok); if (ok) { good++; run++; top = Math.max(top, run); } else { run = 0; missed.add(x.w[0]); list.splice(Math.min(list.length, i + 3), 0, { ...x, again: 1 }); } }
    ui.ask(`<div><p class="gw" lang="en">${esc(x.w[0])}</p><p>${esc(x.w[2])}</p></div>`); if (!ok && !whole) G.say(x); else if (ok && !whole && i % 3 === 2) G.say(x, true); await Promise.all([pass, new Promise(r => setTimeout(r, ok ? 1200 : 3400))]); if (!ui.ok()) return;
  }
  w.want = 24; end(good / 10, `${good}/10`, top > 2 ? `Eng uzun seriya: ${top} ta so'z ketma-ket.` : "Birinchi urinishda topilgan so'zlar.", [...missed]);
}
/* ---- recall the word that holds the sentence together ---- */
async function koprik(w, ui, end) {
  const q = words(7), n = q.length, missed = new Set(); let built = 0, good = 0;
  for (let i = 0; i < q.length; i++) {
    const x = q[i], opts = shuffle([x.w[0], ...G.others(x, 3, y => y.w[0])]); ui.bar(built / n, `${built}/${n}`);
    ui.ask(`<div><p class="gs" lang="en">${G.blankOut(x)}</p><p translate="no">${esc(x.w[2])}</p></div>`); ui.act(`<div class="blocks" lang="en">${opts.map((o, k) => `<button data-n="${k}">${esc(o)}</button>`).join('')}</div>`);
    const b = await ui.tap('.blocks button'); if (!ui.ok()) return; const ok = opts[b.dataset.n] === x.w[0]; document.querySelectorAll('.blocks button').forEach((y, k) => { y.disabled = true; y.classList.toggle('yes', opts[k] === x.w[0]); }); if (!ok) b.classList.add('bad'); if (!x.again) { G.grade(x, ok); if (ok) good++; else missed.add(x.w[0]); }
    ui.ask(`<div><p class="gs" lang="en">${esc(x.w[3])}</p><p>${esc(ok ? x.w[2] : `${x.w[0]}: ${x.w[2]}`)}</p></div>`); G.say(x, true); const hold = new Promise(r => setTimeout(r, ok ? 1500 : 4200));
    if (ok) { chime(); await w.build(++built); } else { setTimeout(thud, 420); q.push({ ...x, again: 1 }); await w.crumble(built + 1); } await hold; if (!ui.ok()) return;
  }
  ui.bar(1, `${n}/${n}`); ui.ask(''); ui.act(''); whistle(); await w.cross(n); end(good / n, `${good}/${n}`, "Ko'prik tayyor, poyezd o'tdi.", [...missed]);
}
/* ---- say it so that the signalman understands ---- */
const match = (say, heard) => { const h = norm(heard).split(' '); let at = 0; return say.split(' ').map(norm).map(x => { const k = h.indexOf(x, Math.max(0, at - 2)); if (k < 0) return 0; at = k + 1; return 1; }); };
async function signal(w, ui, end) {
  const day = app.lesson(today()) ? today() : 1, all = shuffle([...shuffle(app.lesson(day).s.map((s, i) => ({ s, say: () => app.line(day, i) }))).slice(0, 2), ...G.mix(3).map(x => ({ s: x.w[3], say: () => G.say(x, true) }))]); let sum = 0, got = () => { }, dead = false; const hear = V.canHear(), rest = ms => new Promise(r => setTimeout(r, ms));
  // The microphone opens once, on "Jo'nadik", and stays open until the last signal.
  if (hear) { ear = V.openEar({ text: t => got(t), lost: () => { dead = true; got(null); } }); ear.pause(); }
  for (let k = 0; k < all.length; k++) {
    const { s, say } = all[k], ws = s.split(' '), g = w.gate(ws.length); let on = [], bestOn = 0, skip = false; ui.bar(k / all.length, `${k + 1}/${all.length}`);
    const show = () => ui.ask(`<div><p class="gs" lang="en">${ws.map((x, n) => `<span class="${on[n] ? 'lit' : ''}">${esc(x)}</span>`).join(' ')}</p></div>`), note = t => { const n = $('.gnote'); if (n) n.textContent = t; }; show();
    for (let tries = 0; tries < 3 && !skip && bestOn < .8; tries++) {
      ui.act(`<p class="gnote" role="status">Avval tinglang</p><div class="mics">${hear && !dead ? `<span class="gmic">${icon('mic')}</span>` : `<button class="gmic" data-t aria-label="Gapirish">${icon('mic')}</button>`}<button class="line" data-skip>O'tkazish</button></div>`); const pass = new Promise(r => $('[data-skip]').onclick = () => { skip = true; r(); });
      ear?.pause(); await Promise.race([say().catch(() => { }), pass, rest(12000)]); if (!ui.ok()) return; if (skip) break;
      if (hear && !dead) {
        await rest(350); if (!ui.ok()) return; ear.resume(''); $('.gmic').classList.add('on'); note('Endi siz ayting');
        await Promise.race([pass, new Promise(done => { let t = setTimeout(done, 9000); got = x => { if (x === null) return done(); on = match(s, x); show(); g.light(on); clearTimeout(t); t = setTimeout(done, on.every(Boolean) ? 150 : 1900); }; })]); got = () => { }; ear?.pause(); if (!ui.ok()) return;
        bestOn = Math.max(bestOn, on.reduce((a, x) => a + (x || 0), 0) / ws.length); if (bestOn < .8 && !skip) { thud(); $('.gmic')?.classList.remove('on'); note(tries < 2 ? "Yonmagan so'zlarga e'tibor bering, yana bir marta" : 'Yaxshi harakat, keyingi gapga'); await rest(1300); if (!ui.ok()) return; }
      } else {
        // no speech recognition here: compare yourself with the model and judge honestly
        note("Mikrofonni bosib ayting, tugatgach yana bosing"); await Promise.race([ui.tap('[data-t]'), pass]); if (!ui.ok()) return; if (skip) break; let stop; try { stop = await V.record(); } catch { note('Mikrofon ochilmadi. Brauzerda ruxsat bering.'); await rest(1800); continue; } $('.gmic').classList.add('on'); await Promise.race([ui.tap('[data-t]'), pass]); const url = await stop(); if (!ui.ok()) return; if (skip) break; $('.gmic').classList.remove('on'); note("O'zingizni eshiting…"); await new Promise(r => { const a = new Audio(url); a.onended = a.onerror = r; a.play().catch(r); }); if (!ui.ok()) return;
        ui.act(`<p class="gnote">Arturnikiga o'xshadimi?</p><div class="mics"><button class="line" data-no>Yana aytaman</button><button class="big" data-yes>Ha, o'xshadi</button></div>`); const b = await ui.tap('button'); if (!ui.ok()) return; if ('yes' in b.dataset) { on = ws.map(() => 1); g.light(on); show(); bestOn = 1; }
      }
    }
    sum += bestOn; if (bestOn >= .8) chime(); ui.act(''); await g.open(); if (!ui.ok()) return;
  }
  ear?.close(); ear = null; const v = sum / all.length; end(v, Math.round(v * 100) + '%', hear ? "Aytgan so'zlaringizning shuncha qismi tushunildi." : "O'zingiz baholagan natija.");
}
/* ---- hear an announcement, find the platform or the time ---- */
const TOWN = ['York', 'Leeds', 'Bath', 'Oxford', 'Bristol', 'Glasgow', 'Cambridge', 'Brighton', 'Liverpool', 'Durham'], NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], MINS = { 10: 'ten', 15: 'fifteen', 20: 'twenty', 25: 'twenty-five', 35: 'thirty-five', 40: 'forty', 45: 'forty-five', 50: 'fifty', 55: 'fifty-five' };
const rnd = a => a[Math.random() * a.length | 0], hour = t => `${NUM[t[0]]} ${MINS[t[1]]}`, clock = t => t.join(':');
function notice(i) {
  const [a, b] = shuffle(TOWN), ps = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), ts = shuffle(Object.keys(MINS)).slice(0, 3).map((m, k) => [1 + (Math.random() * 12 | 0), +m]), byTime = i % 3 === 2;
  if (byTime) return { q: `${a}: poyezd soat nechada?`, opts: ts.map(clock), ok: 0, say: rnd([`The ${hour(ts[1])} service to ${a} has been cancelled. The next train to ${a} will leave at ${hour(ts[0])}. The train to ${b} is still expected at ${hour(ts[2])}.`, `Passengers for ${b}, your train leaves at ${hour(ts[1])}. The train to ${a} is running late. It will now depart at ${hour(ts[0])}, not at ${hour(ts[2])}.`]) };
  const P = ps.map(x => NUM[x]), easy = [`The ${hour(ts[0])} train to ${a} is now ready to leave from platform ${P[0]}. The train to ${b} will arrive at platform ${P[1]}.`, `Good morning. The next train at platform ${P[1]} goes to ${b}. Passengers for ${a}, please go to platform ${P[0]}.`], hard = [`Here is a platform change. The ${hour(ts[0])} train to ${a} will not leave from platform ${P[1]}. Please go to platform ${P[0]}. Platform ${P[2]} is closed today.`, `We are sorry to announce that the train to ${b} is delayed. It will arrive at platform ${P[2]}. The train to ${a} was due at platform ${P[1]}, but it is now waiting at platform ${P[0]}.`];
  return { q: `${a}: qaysi platforma?`, opts: ps.map(x => 'Platform ' + x), ok: 0, say: rnd(i < 2 ? easy : hard) };
}
async function perron(w, ui, end) {
  let good = 0; const N = 7;
  for (let i = 0; i < N; i++) {
    const x = notice(i), ord = shuffle([0, 1, 2]), opts = ord.map(k => x.opts[k]), right = ord.indexOf(0); ui.bar(i / N, `${i + 1}/${N}`); const tell = () => V.speak(x.say, .96).catch(() => { });
    ui.ask(`<div><p class="gs">${esc(x.q)}</p><button class="gear" aria-label="Qayta eshitish">${icon('play')}</button></div>`); $('.gear').onclick = tell; ui.act(`<div class="lanes" lang="en">${opts.map((o, n) => `<button data-n="${n}">${esc(o)}</button>`).join('')}</div>`);
    const j = w.junction(opts, 9, true); [784, 659].forEach((f, k) => tone(f, k * .28, .7)); setTimeout(() => ui.ok() && tell(), 1100);
    const b = await ui.tap('.lanes button'); if (!ui.ok()) return; V.hush(); const ok = +b.dataset.n === right; document.querySelectorAll('.lanes button').forEach((y, n) => { y.disabled = true; y.classList.toggle('yes', n === right); }); if (!ok) b.classList.add('bad'); else good++;
    const pass = j.choose(+b.dataset.n); j.mark(ok, right); ok ? chime() : thud(); ui.ask(`<div><p lang="en">${esc(x.say)}</p></div>`); await Promise.all([pass, new Promise(r => setTimeout(r, ok ? 2600 : 6000))]); if (!ui.ok()) return;
  }
  w.want = 22; end(good / N, `${good}/${N}`, "E'londan to'g'ri tushunilgan javoblar.");
}
/* ---- build a sentence, wagon by wagon ---- */
async function vagon(w, ui, end) {
  const list = G.mix(24).filter(x => { const n = x.w[3].split(' ').length; return n >= 5 && n <= 8; }).slice(0, 6), N = list.length, S1 = w.shunt(); let good = 0; const missed = [];
  for (let i = 0; i < N; i++) {
    const x = list[i], ws = x.w[3].replace(/[.!?]$/, '').split(' '), mark = x.w[3].match(/[.!?]$/)?.[0] || ''; let at = 0, miss = 0, heard = false; ui.bar(i / N, `${i + 1}/${N}`);
    const show = () => ui.ask(`<div><p class="gs" lang="en">${at ? esc(ws.slice(0, at).join(' ')) + (at === ws.length ? mark : ' …') : '…'}</p><p><b lang="en">${esc(x.w[0])}</b>: ${esc(x.w[2])}</p></div>`); show();
    ui.act(`<div class="flow" lang="en">${shuffle(ws.map((t, n) => [t, n])).map(([t]) => `<button data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="mics" style="margin-top:12px"><button class="line" data-ear>${icon('play')}<span>Gapni eshitish</span></button></div>`); $('[data-ear]').onclick = () => { heard = true; G.say(x, true); };
    while (at < ws.length) { const b = await ui.tap('.flow button'); if (!ui.ok()) return; if (b.dataset.t !== ws[at]) { miss++; thud(); S1.bad(); b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); if (miss === 4) { const h = [...document.querySelectorAll('.flow button:not(:disabled)')].find(y => y.dataset.t === ws[at]); h?.classList.add('yes'); } continue; } b.disabled = true; b.classList.remove('bad', 'yes'); at++; tone(196 + at * 24, 0, .22, .08); show(); await S1.add(ws[at - 1] + (at === ws.length ? mark : '')); if (!ui.ok()) return; }
    const ok = miss < 2; if (ok && !heard) good++; else if (!ok) missed.push(x.w[0]); G.grade(x, ok); chime(); ui.act(''); await Promise.all([G.say(x, true), new Promise(r => setTimeout(r, 900))]); if (!ui.ok()) return; whistle(); await S1.depart(); if (!ui.ok()) return; if (i < N - 1) await S1.reset(); if (!ui.ok()) return;
  }
  end(good / N, `${good}/${N}`, "Yordamsiz, xatosiz tuzilgan gaplar.", missed);
}
/* ---- every word into the van of its subject ---- */
const CLUSTER = [['ish', 'savdo', 'pul'], ['sayohat', 'transport', 'shahar'], ['xarakter', 'hissiyot', 'munosabat'], ['siyosat', 'xalqaro', 'jinoyat'], ['texnologiya', 'media'], ['tabiat', 'hayvonlar', 'ekologiya'], ['salomatlik', 'sport'], ['ovqat'], ['uy', 'kiyim'], ['talim', 'sanat', 'fan', 'koinot']];
async function yuk(w, ui, end) {
  const ts = shuffle(CLUSTER).slice(0, 3).map(rnd).map(c => BANK.find(b => b.id === c)), name = t => t[lang()] || t.uz, list = shuffle(ts.flatMap((t, k) => shuffle(G.topic(t.id)).slice(0, 4).map(x => ({ x, k })))), N = list.length, V3 = w.vans(ts.map(name)), missed = []; let good = 0;
  for (let i = 0; i < N; i++) {
    const { x, k } = list[i]; ui.bar(i / N, `${i + 1}/${N}`); ui.ask(`<div><p class="gw" lang="en">${esc(x.w[0])}</p></div>`); ui.act(`<div class="lanes">${ts.map((t, n) => `<button data-n="${n}">${esc(name(t))}</button>`).join('')}</div>`); V3.show?.(x.w[0]); G.say(x);
    const b = await ui.tap('.lanes button'); if (!ui.ok()) return; const n = +b.dataset.n, ok = n === k; document.querySelectorAll('.lanes button').forEach((y, q) => { y.disabled = true; y.classList.toggle('yes', q === k); }); if (!ok) b.classList.add('bad'); G.grade(x, ok); ok ? (good++, chime()) : (missed.push(x.w[0]), thud());
    ui.ask(`<div><p class="gw" lang="en">${esc(x.w[0])}</p><p>${esc(x.w[2])}</p></div>`); await V3.drop(n, ok); if (!ok) { await new Promise(r => setTimeout(r, 700)); await V3.drop(k, true); } await new Promise(r => setTimeout(r, ok ? 550 : 1500)); if (!ui.ok()) return;
  }
  ui.ask(''); ui.act(''); whistle(); await V3.depart(); end(good / N, `${good}/${N}`, "Birinchi urinishda to'g'ri vagonga tushgan so'zlar.", missed);
}
/* ---- right or wrong, before the dark ---- */
async function tunnel(w, ui, end) {
  const mine = S.err.filter(e => e.why && e.bad.split(' ').length > 2 && e.bad.length < 80 && !/[:_…]/.test(e.good)).slice(-20).map(e => [e.bad, e.good, e.why]), N = 9, list = shuffle([...shuffle(mine).slice(0, 2), ...shuffle(PAIRS2)].slice(0, N)); let good = 0; const slips = [];
  for (let i = 0; i < N; i++) {
    const [bad, fix, why] = list[i], wrong = Math.random() < .55; ui.bar(i / N, `${i + 1}/${N}`); ui.ask(`<div><p class="gs" lang="en">${esc(wrong ? bad : fix)}</p></div>`); ui.act(`<div class="blocks"><button data-v="1">To'g'ri</button><button data-v="0">Xato</button></div>`); const t = w.tunnel(8);
    const b = await ui.tap('.blocks button'); if (!ui.ok()) return; const ok = (b.dataset.v === '0') === wrong; document.querySelectorAll('.blocks button').forEach(y => { y.disabled = true; y.classList.toggle('yes', (y.dataset.v === '0') === wrong); }); if (ok) good++; else { b.classList.add('bad'); slips.push({ bad, good: fix, why }); } ok ? chime() : thud();
    ui.ask(`<div><p class="gs" lang="en">${esc(fix)}</p>${wrong || !ok ? `<p>${esc(why)}</p>` : ''}</div>`); await Promise.all([t.choose(ok), new Promise(r => setTimeout(r, ok && !wrong ? 1200 : 4200))]); if (!ui.ok()) return;
  }
  if (slips.length) addErrors(slips, today()); w.want = 22; end(good / N, `${good}/${N}`, slips.length ? "Topilmagan xatolar daftaringizga yozildi." : 'Birorta xato o\'tib ketmadi.');
}
/* ---- keep talking ---- */
const PUSH = ['For example, …', 'The reason is that …', 'What I mean is …', 'On the other hand, …', 'Last year, I …', 'It depends on …', 'To be honest, …', 'Another thing is …', 'If I had more time, I would …', 'Let me think. …'];
async function tolxtama(w, ui, end) {
  const n = today(), q = app.title(n).q; let st; ui.ask(`<div><p class="gs" lang="en">${esc(q)}</p></div>`);
  try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch { ui.act(`<div class="gintro"><p>Mikrofon ochilmadi. Brauzer sozlamalarida shu saytga ruxsat bering.</p><a class="line" href="#oyin">Orqaga</a></div>`); return; }
  if (!ui.ok()) { st.getTracks().forEach(t => t.stop()); return; }
  const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(st).connect(an); const buf = new Float32Array(1024), hints = shuffle(PUSH), SEC = 60;
  ui.act(`<div class="steam"><p class="push" lang="en"></p><div class="boiler" aria-hidden="true"><i></i></div><p class="gnote" role="status">Gapiring</p><button class="line" data-stop>Tugatish</button></div>`); w.want = 6;
  let floor = .01, steam = .5, voiced = 0, streak = 0, long = 0, quiet = 0, pauses = 0, hint = 0, t0 = performance.now(), last = t0, halt = false; $('[data-stop]').onclick = () => halt = true;
  await new Promise(done => { const id = setInterval(() => {
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000), t = (now - t0) / 1000; last = now; if (!ui.ok() || halt || t >= SEC) { clearInterval(id); return done(); }
    an.getFloatTimeDomainData(buf); let e = 0; for (const x of buf) e += x * x; e = Math.sqrt(e / buf.length); floor += (e - floor) * (e < floor ? .3 : .004); const on = e > Math.max(.008, floor * 2.4);
    if (on) { voiced += dt; quiet = 0; streak += dt; long = Math.max(long, streak); steam = Math.min(1, steam + dt * .3); } else { quiet += dt; if (quiet > 1.6) { if (streak > 0) { pauses++; streak = 0; $('.push').textContent = hints[hint++ % hints.length]; } steam = Math.max(0, steam - dt * .32); } else { streak += streak ? dt : 0; } }
    if (streak > 2.5) $('.push').textContent = ''; w.want = 2 + steam * 27; $('.boiler i').style.setProperty('--v', steam); $('.gnote').textContent = quiet > 1.6 ? "Bug' kamayyapti, davom eting" : long > 12 && streak === long ? `${Math.round(long)} soniya to'xtamay` : 'Zo\'r, davom eting'; ui.bar(t / SEC, mmss(Math.ceil(SEC - t)));
  }, 50); });
  st.getTracks().forEach(t => t.stop()); if (!ui.ok()) return; w.want = 8; const old = S.lab.long || 0; if (long > old) { S.lab.long = Math.round(long); save('lab'); }
  end(Math.min(1, long / 45), Math.round(long) + ' s', `Eng uzun to'xtovsiz nutqingiz. ${pauses} ta uzoq pauza.${old && long > old ? ` Yangi rekord, avval ${old} soniya edi.` : ''}`, [], `<a class="line" href="#artur">Endi Arturga aytib bering</a>`);
}
