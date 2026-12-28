// Practice by sub-skill: a small quiz engine, sounds made on the device, timed talks, checked essays and the dictionary.
import { SKILLS, DRILLS, CUES, ESSAYS, PAIRS, NAMES } from '../data/lab.js';

import { GAMES } from '../data/games.js';
import { $, esc, right, norm, shuffle, today, mmss, TOTAL } from './util.js';
import { S, save, addErrors } from './store.js';
import { icon, hue } from './art.js';
import * as V from './voice.js';
import * as Snd from './sound.js';
import * as AI from './ai.js';
let app = null; export const setup = o => app = o;
export const score = (id, v) => { const o = S.lab[id] || { best: 0, n: 0 }; S.lab[id] = { best: Math.max(o.best, v), n: o.n + 1, t: Date.now() }; save('lab'); };
// How much of the road is behind you: two thirds from the daily course, one third from the drills.
export const road = k => { const t = SKILLS[k].tasks[0], d = Object.values(S.done).filter(x => x[t] > 0 || (/read|listen/.test(t) && x.input > 0)).length, l = DRILLS.filter(x => x.s === k && x.k !== 'arch' && x.k !== 'link'); return Math.min(1, .67 * d / TOTAL + .33 * l.reduce((a, x) => a + (S.lab[x.id]?.best || 0), 0) / (l.length || 1)); };
const pct = v => v && v < .01 ? '1%' : Math.round(v * 100) + '%';
const ring = v => `<span class="ring" style="--v:${v}">${Math.round(v * 100)}</span>`;
const ICON = { speaking: 'mic', listening: 'listen', reading: 'read', writing: 'write', vocabulary: 'warm', grammar: 'grammar' };
export function vHome(main) {
  const row = (h, i, t, d) => `<a class="skill ${hue(i)}" href="#${h}">${icon(i)}<div><b>${t}</b><span>${d}</span></div></a>`;
  main.innerHTML = `<div class="page wide"><h1>Mashqlar</h1><form id="look" class="look">${icon('find')}<input id="lq" type="search" placeholder="Istalgan so'z: olma yoki apple" aria-label="Lug'atdan qidirish" autocapitalize="off" autocomplete="off" enterkeyhint="search"></form>
<a class="artur" href="#artur"><div><div data-living="arthur" data-foc=".5,.35" data-drift=".05" data-fade="1"></div></div><div><b>Artur bilan gaplashing</b><span class="big sunny">${icon('mic')}<span>Suhbatni boshlash</span></span></div></a>
<h2>Ko'nikmalar</h2><div class="skills">${Object.entries(SKILLS).map(([k, x]) => { const v = road(k); return `<a class="skill ${hue(k)}" href="#mashq-${k}">${icon(ICON[k])}<div><b>${x.u}</b><div class="meter"><i style="--v:${Math.max(.02, v)}"></i></div></div><em>${pct(v)}</em></a>`; }).join('')}</div>
<h2>O'yinlar</h2><div class="games">${GAMES.map(g => `<a class="gcard ${g.id}" href="#oyin-${g.id}"><b>${esc(g.t)}</b></a>`).join('')}</div>
<h2>Kutubxona</h2><div class="skills shelf">${row('material-read', 'read', "O'qish", '50 ta matn')}${row('material-listen', 'listen', 'Tinglash', '67 ta audio')}${row('material-write', 'write', 'Yozish', '85 ta topshiriq')}${row('mavzu', 'warm', "Mavzuli so'zlar", "864 so'z")}${row('video', 'video', 'Videolar', '150 ta video')}${row('lugat', 'find', "Lug'at", 'Internetsiz')}</div></div>`;
}
export function vSkill(main, k) {
  const x = SKILLS[k], n = today(), td = app.tasks(n).filter(t => x.tasks.includes(t.k));
  main.innerHTML = `<div class="page wide"><a class="back" href="#mashq">${icon('back')}Mashqlar</a><div class="thead"><h1>${x.t}</h1><p class="lead">${x.d}. Bosib o'tilgan yo'l: ${pct(road(k))}.</p></div>
<h2>Bugungi darsdan</h2><ul class="drills">${td.map(t => `<li><a class="today" href="#kun-${n}-${t.k}"><span><b>${esc(t.t)}</b><small>${esc(t.s)}</small></span>${app.isDone(n, t.k) ? icon('tick') : `<small>${t.m} daq</small>`}</a></li>`).join('')}</ul>
<h2>Qismlar bo'yicha</h2><ul class="drills">${DRILLS.filter(d => d.s === k).map(d => `<li><a href="${d.k === 'link' ? '#' + d.h : '#mashq-' + d.id}"><span><b>${esc(d.t)}</b><small>${esc(d.d)}</small></span>${/arch|link/.test(d.k) ? icon('next') : ring(S.lab[d.id]?.best || 0)}</a></li>`).join('')}${GAMES.filter(g => g.s === k).map(g => `<li><a href="#oyin-${g.id}"><span><b>${esc(g.t)}</b><small>3D o'yin. ${esc(g.d)}</small></span>${ring(S.lab['g-' + g.id]?.best || 0)}</a></li>`).join('')}${{ reading: ['material-read', "O'qish kutubxonasi", '50 ta matn, savollari bilan'], listening: ['material-listen', 'Tinglash kutubxonasi', '67 ta audio, savollari bilan'], writing: ['material-write', 'Yozish topshiriqlari', "85 ta topshiriq: abzas, xat, insho, grafik"], vocabulary: ['mavzu', "Mavzuli so'zlar", "36 mavzu, 864 so'z"] }[k]?.reduce((a, v, i) => a + ['<li><a href="#' + v + '"><span>', '<b>' + v + '</b>', '<small>' + v + '</small></span>' + icon('next') + '</a></li>'][i], '') || ''}${k === 'listening' || k === 'grammar' ? `<li><a href="#video"><span><b>Videolar</b><small>150 ta video, mavzular bo'yicha</small></span>${icon('next')}</a></li>` : ''}${k === 'vocabulary' ? `<li><a href="#lugat"><span><b>Lug'at</b><small>Istalgan so'z, o'zbekcha yoki inglizcha</small></span>${icon('next')}</a></li>` : ''}</ul></div>`;
}
const top = d => `<a class="back" href="#mashq-${d.s}">${icon('back')}${SKILLS[d.s].t}</a><div class="thead"><h1>${esc(d.t)}</h1><p class="lead">${esc(d.d)}</p></div>`;
export function vDrill(main, id) {
  const d = DRILLS.find(x => x.id === id); if (!d) return vHome(main);
  if (d.k === 'talk') return app.talk({ n: today(), k: 'lab-' + d.id, brief: d.b, hint: d.t, back: 'mashq-' + d.s });
  main.innerHTML = `<div class="page">${top(d)}<div id="g"></div></div>`; const el = $('#g');
  if (d.k === 'quiz') quiz(el, d, d.q); else if (d.k === 'cue') cue(el, d); else if (d.k === 'arch') arch(el, d); else if (d.k === 'write') essays(el); else quiz(el, d, make(d), () => make(d));
}
/* ---- items made on the device ---- */
const R = n => Math.random() * n | 0, two = x => String(x).padStart(2, '0');
function make(d) {
  if (d.k === 'pairs') return shuffle(PAIRS).slice(0, 8).map(p => { const i = R(2); return ['mc', 'Qaysi biri aytildi?', p, i, `${p[0]} / ${p[1]}`, null, p[i]]; });
  if (d.k === 'spell') return shuffle(NAMES).slice(0, 6).map(w => ['gap', 'Familiyani yozing', null, w, w.toUpperCase().split('').join('-'), null, `The name is ${w}. That's ${w.toUpperCase().split('').join(', ')}.`]);
  if (d.k === 'dict') { const n = Math.min(14, today()), day = 1 + R(n); return shuffle(app.lesson(day).s.map((s, i) => [s, i])).slice(0, 5).map(([s, i]) => ['say', 'Eshitganingizni aynan yozing', null, s, '', null, () => app.line(day, i)]); }
  const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ords = x => x + (x % 10 === 1 && x !== 11 ? 'st' : x % 10 === 2 && x !== 12 ? 'nd' : x % 10 === 3 && x !== 13 ? 'rd' : 'th');
  return shuffle([0, 1, 2, 3, 4, 5, 6, 7]).map(k => {
    if (k < 2) { const t = 3 + R(7), teen = R(2), W = { 3: 'thir', 4: 'four', 5: 'fif', 6: 'six', 7: 'seven', 8: 'eigh', 9: 'nine' }, v = teen ? 10 + t : t * 10; return ['mc', 'Qaysi raqam?', [String(10 + t), String(t * 10)], teen ? 0 : 1, 'teen oxiri cho\'ziladi, ty qisqa.', null, `It's ${v}.`]; }
    if (k === 2) { const a = 2 + R(90), b = 5 + R(90); return ['gap', 'Narxni yozing (masalan 4.50)', null, `${a}.${two(b)}|£${a}.${two(b)}`, '', null, `That's ${a} pounds ${b}, please.`]; }
    if (k === 3) { const h = 1 + R(12), m = [15, 30, 45][R(3)], h2 = m === 45 ? h % 12 + 1 : h; return ['gap', 'Vaqtni yozing (masalan 7:15)', null, `${h}:${m}|${two(h)}:${m}`, m === 45 ? `quarter to ${h2} = ${h}:45` : '', null, `The train leaves at ${m === 15 ? 'quarter past' : m === 30 ? 'half past' : 'quarter to'} ${h2}.`]; }
    if (k === 4) { const p = Array.from({ length: 6 }, () => R(10)); return ['gap', 'Telefon raqamini yozing (6 raqam)', null, p.join('') + '|' + p.slice(0, 3).join('') + ' ' + p.slice(3).join(''), 'Britaniyada 0 = oh.', null, `My number is ${p.slice(0, 3).join(', ')}, ${p.slice(3).join(', ')}.`]; }
    if (k === 5) { const x = 1 + R(28), m = M[R(12)]; return ['gap', 'Sanani yozing (masalan 5 May)', null, `${x} ${m}|${ords(x)} ${m}|${m} ${x}|${ords(x)} of ${m}`, '', null, `The meeting is on the ${ords(x)} of ${m}.`]; }
    if (k === 6) { const y = 1900 + R(100); return ['gap', 'Yilni yozing', null, String(y), '', null, `She was born in ${String(y).slice(0, 2)} ${y % 100 < 10 ? 'oh ' + y % 100 : y % 100}.`]; }
    const a = 110 + R(880); return ['gap', 'Sonni yozing', null, String(a), 'hundred dan keyin and.', null, `There are ${a} students in the building.`];
  });
}
const okItem = q => Array.isArray(q) && (q[0] === 'mc' ? Array.isArray(q[2]) && q[2].length > 1 && Number.isInteger(q[3]) && q[3] >= 0 && q[3] < q[2].length : q[0] === 'gap' ? typeof q[3] === 'string' && q[3] : q[0] === 'order' && Array.isArray(q[2]) && q[2].length > 2) && typeof q[1] === 'string';
/* ---- one question at a time ---- */
function quiz(el, d, list, remake) {
  let i = 0, ok = 0;
  const hear = q => { const s = q[6]; return (typeof s === 'function' ? s() : V.speak(s, .95)).catch(() => $('#aud') && ($('#aud').textContent = 'Ovoz ochilmadi. Yana bosing.')); };
  const judge = (good, q, shown) => { good ? Snd.good() : Snd.miss(); if (good) ok++; else if (q[0] === 'gap' && !q[6]) addErrors([{ bad: q[1].replace(/___/, shown || '…'), good: q[1].replace(/___/, q[3].split('|')[0]), why: q[4] || '' }], today()); const a = $('.after', el); a.className = 'after ' + (good ? 'ok' : 'no'); a.innerHTML = `<p><b>${good ? "To'g'ri." : 'Javob: ' + esc(q[0] === 'mc' ? q[2][q[3]] : q[0] === 'order' ? q[2][0] + ' …' : q[3].split('|')[0])}</b> ${esc(q[4] || '')}</p><button class="big" data-nx>${i + 1 < list.length ? 'Keyingisi' : 'Natija'}</button>`; el.querySelectorAll('.pick button,.qz input,.qz .ck').forEach(b => b.disabled = true); $('[data-nx]', el).onclick = () => { i++; draw(); }; $('[data-nx]', el).focus({ preventScroll: true }); a.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  const draw = () => {
    const q = list[i]; if (!q) return done(); const head = `<div class="ghead"><progress max="${list.length}" value="${i}"></progress><span>${i + 1}/${list.length}</span></div>`, pas = q[5] ? `<div class="card" lang="en">${esc(q[5])}</div>` : '', ear = q[6] ? `<button class="ear" data-hear aria-label="Eshitish">${icon('play')}</button><p class="hint" id="aud" style="text-align:center">Qayta eshitsangiz ham bo'ladi.</p>` : '';
    if (q[0] === 'mc') el.innerHTML = `${head}<div class="qz">${pas}${ear}<h2>${esc(q[1])}</h2>${d.say ? `<button class="line" data-w>${icon('play')}Eshitish</button>` : ''}<div class="pick">${q[2].map((o, n) => `<button data-n="${n}">${esc(o)}</button>`).join('')}</div><div class="after"></div></div>`;
    else if (q[0] === 'order') { const o = shuffle(q[2].map((s, n) => [s, n])); el.innerHTML = `${head}<div class="qz"><h2>${esc(q[1])}</h2><ol class="steps" id="built" lang="en"></ol><div class="pick" lang="en" style="grid-template-columns:1fr">${o.map(([s, n]) => `<button data-n="${n}">${esc(s)}</button>`).join('')}</div><div class="after"></div></div>`; }
    else el.innerHTML = `${head}<form class="qz">${pas}${ear}<h2>${esc(q[1])}</h2><input id="qi" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Javob"><div class="row"><button class="big ck">Tekshirish</button></div><div class="after"></div></form>`;
    if (q[6]) { $('[data-hear]', el).onclick = () => hear(q); hear(q); } if (d.say) $('[data-w]', el).onclick = () => V.speak(q[1]).catch(() => { });
    if (q[0] === 'mc') el.querySelectorAll('.pick button').forEach(b => b.onclick = () => { const g = +b.dataset.n === q[3]; b.classList.add(g ? 'yes' : 'bad'); if (d.say) V.speak(q[1]).catch(() => { }); judge(g, q); });
    else if (q[0] === 'order') { let k = 0, miss = 0; el.querySelectorAll('.pick button').forEach(b => b.onclick = () => { if (+b.dataset.n !== k) { miss++; b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); return; } const li = document.createElement('li'); li.append(document.createElement('span')); li.firstChild.textContent = q[2][k]; $('#built', el).append(li); b.remove(); if (++k === q[2].length) judge(miss < 2, q); }); }
    else $('form', el).onsubmit = e => { e.preventDefault(); const v = $('#qi', el).value; if (!v.trim()) return; const g = q[0] === 'say' ? norm(v) === norm(q[3]) : right(q[3], v); if (q[0] === 'say') { const A = norm(q[3]).split(' '), B = norm(v).split(' '); const near = A.filter(w => B.includes(w)).length / A.length; judge(near >= .85, q); $('.after p', el).innerHTML = `<b>${Math.round(near * 100)}% to'g'ri.</b> <span lang="en">${q[3].split(' ').map(w => B.includes(norm(w)) ? esc(w) : `<u>${esc(w)}</u>`).join(' ')}</span>`; } else judge(g, q, v); };
  };
  const done = () => {
    score(d.id, ok / list.length); el.innerHTML = `<div class="case"><h2>${ok === list.length ? 'Xatosiz!' : ok / list.length >= .6 ? 'Yaxshi ish' : 'Yana bir urinish foyda beradi'}</h2><p class="score">${ok}/${list.length}</p><p>Eng yaxshi natija: ${Math.round(S.lab[d.id].best * 100)}%</p><div class="row"><button class="big" data-new>${remake ? "Yangi to'plam" : "Yangi savollar"}</button><button class="line" data-same>Shularni qayta</button></div><p id="ns" role="status"></p></div>`;
    $('[data-same]', el).onclick = () => quiz(el, d, list, remake);
    $('[data-new]', el).onclick = async e => { if (remake) return quiz(el, d, remake(), remake); e.target.disabled = true; $('#ns', el).textContent = 'Yangi savollar yozilyapti…'; try { const r = await AI.askJson(AI.drillPrompt(d, today())), l = (r.q || []).filter(okItem); if (l.length < 3) throw Error('shape'); if (el.isConnected) quiz(el, d, l); } catch (x) { e.target.disabled = false; $('#ns', el).textContent = x.message === 'shape' ? "To'plam to'liq chiqmadi. Yana bosing." : AI.explain(x); } };
  };
  draw();
}
/* ---- timed talk with a cue card ---- */
function cue(el, d) {
  const c = CUES[(today() + (S.lab[d.id]?.n || 0)) % CUES.length], runs = d.runs; let k = -1, tm = 0, said = '', all = '', mic = null, rec = null;
  const card = `<div class="card cue" lang="en"><h2>${esc(c[0])}</h2><p>You should say:</p><ul>${c[1].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  const stop = async () => { clearInterval(tm); const m = mic; mic = null; try { await m?.stop(); } catch { } if (rec) { const f = rec; rec = null; try { cue.url = await f(); } catch { } } if (said) all += ' ' + said; said = ''; };
  const step = async () => {
    await stop(); k++; if (k > runs.length) return end(); const plan = k === 0, sec = plan ? d.plan : runs[k - 1], t0 = Date.now();
    el.innerHTML = `${card}<div class="timer"><div class="dial"><b id="tm">${mmss(sec)}</b></div><p>${plan ? "Reja: 4–5 ta so'z yozing, gap emas." : runs.length > 1 ? `${k}-marta. Xuddi shu hikoya, ${sec} soniyada.` : "Gapiring. To'xtab qolsangiz, misol qo'shing."}</p><button class="big" data-st>${plan ? 'Tayyorman, gapiraman' : 'Tugatdim'}</button></div>`;
    $('[data-st]', el).onclick = step; tm = setInterval(() => { if (!el.isConnected) return stop(); const s = Math.max(0, sec - (Date.now() - t0) / 1000), b = $('#tm', el); if (!b) return; b.textContent = mmss(Math.ceil(s)); $('.dial', el).style.setProperty('--p', 1 - s / sec); if (!s) step(); }, 250);
    if (!plan) { if (V.canHear() && AI.canAsk()) mic = V.listen(t => said = t, () => mic = null); else try { rec = await V.record(); } catch { } }
  };
  const end = async () => {
    score(d.id, 1); el.innerHTML = `${card}<div class="fbk"><h2>Aytib bo'ldingiz</h2>${cue.url ? `<audio controls src="${cue.url}" style="width:100%"></audio>` : ''}<p id="cs" role="status">${all.trim() ? 'Artur nutqingizni tahlil qilyapti…' : "O'zingizni eshiting: 4 bandning hammasiga javob berdingizmi? Fikrlar because, for example, in the end bilan ulandimi?"}</p><div class="row"><button class="big" data-more>Yangi mavzu</button></div></div>`; $('[data-more]', el).onclick = () => cue(el, d); if (!all.trim()) return;
    try { const r = await AI.askJson(AI.speechPrompt(c[0], all, runs.reduce((a, b) => a + b))); addErrors(r.errors || [], today()); if ($('#cs', el)) $('#cs', el).outerHTML = `<p>${esc(r.summary)}</p>${[...(r.errors || []), ...(r.better || []).map(b => ({ bad: b.said, good: b.native, why: '' }))].map(e => `<div class="fix"><s lang="en">${esc(e.bad)}</s><b lang="en">${esc(e.good)}</b><span>${esc(e.why)}</span></div>`).join('')}<p>Bog'lovchilar: <b lang="en">${esc(r.links)}</b></p>`; } catch (e) { if ($('#cs', el)) $('#cs', el).textContent = AI.explain(e); }
  };
  el.innerHTML = `${card}<ol class="steps"><li><span>${d.plan} soniya reja tuzasiz.</span></li><li><span>${runs.length > 1 ? 'Bir hikoyani uch marta, tobora tezroq aytasiz.' : '2 daqiqa to\'xtamay gapirasiz.'}</span></li><li><span>Yozuvni eshitasiz yoki Artur tahlilini olasiz.</span></li></ol><button class="big" data-st>Boshlash</button>`; $('[data-st]', el).onclick = step;
}
function arch(el, d) { const n = today(), l = []; for (let i = 1; i <= n; i++) { const t = app.text(i, d.m); if (t) l.push([i, t.t]); } el.innerHTML = `<ul class="drills">${l.reverse().map(([i, t]) => `<li><a href="#kun-${i}-${d.m}"><span><b lang="en">${esc(t)}</b><small>${i}-kun</small></span>${app.isDone(i, d.m) ? icon('tick') : icon('next')}</a></li>`).join('')}</ul>`; }
function essays(el) { el.innerHTML = `<ul class="drills">${ESSAYS.map((e, i) => `<li><a href="#insho-${i}"><span><b>${e[0]}</b><small lang="en">${esc(e[1])}</small></span>${S.wr['e' + i]?.fb ? ring(Math.min(1, S.wr['e' + i].fb.band / 9)).replace(/>\d+</, `>${esc(S.wr['e' + i].fb.band)}<`) : icon('next')}</a></li>`).join('')}</ul>`; }
export { ESSAYS };
