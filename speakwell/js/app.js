// Speakwell: screens, routing and events.
import { START, TOTAL, PHASES, WEEKS, FILMS, QUOTES, UNI, PAPER, BOOKS } from '../data/plan.js';
import { LESSONS } from '../data/lessons.js';
import { TIMES as T7 } from '../data/times.js';
import { TEXTS } from '../data/texts.js';
import { TEXTS2 } from '../data/texts2.js';
import { MINI, videoOf, seenBefore } from '../data/videos.js';
import * as I from './i18n.js';
import { SKILLS, DRILLS } from '../data/lab.js';
import { gameOf, GAMES } from '../data/games.js';
import { IN_CLAUDE, ABOUT } from './config.js';
import { $, esc, right, dateOf, dayNumber, today, weekOf, planOf, dayName, dateText, mmss, cap } from './util.js';
import { S, save, connect, mark, isDone as rawDone, addErrors, onSync, wipe, dump, restore } from './store.js';
import * as V from './voice.js';
import * as AI from './ai.js';
import * as G from './games.js';
import * as auth from './auth.js';
import * as R from './remind.js';
import * as T from './talk.js';
import * as L from './lab.js';
import * as fx from './fx.js';
import * as Train from './train.js';
import * as Lib from './library.js';
import * as Dict from './dict.js';
import * as Me from './me.js';
import { mount } from './living.js';
import { icon, hue } from './art.js';
import * as Snd from './sound.js';

const main = $('#main'), set = S.set;
const conf = () => ({ name: '', phone: '', photo: '', theme: 'auto', lang: 'uz', hours: 3, about: ABOUT, rem: { from: '08:00', to: '22:00', every: 4 }, ...S.set });
const name = () => conf().name || auth.user()?.name || '';
const keep = o => { Object.assign(S.set, o); save('set'); };
const toast = (t, bad) => { const e = $('#toast'); e.textContent = t; e.className = bad ? 'bad on' : 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => e.className = '', 4200); };
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
const lesson = n => LESSONS[n - 1] || S.gen[n];
// Two texts a day: one to read, one to hear. texts.js and texts2.js alternate; lessons Arthur writes carry both.
const text = (n, m) => { const a = TEXTS[n - 1], b = TEXTS2[n - 1]; if (a) return a.m === m ? a : b; const g = S.gen[n]; return g && (m === 'listen' ? g.listen || g.text : g.text); };
const slot = (n, m) => TEXTS[n - 1] && TEXTS[n - 1].m !== m || !TEXTS[n - 1] && m === 'listen' ? '2' : '';
const isDone = (n, k) => rawDone(n, k) || (k === 'read' || k === 'listen') && !slot(n, k) && rawDone(n, 'input');
const phaseOf = n => PHASES.findIndex(p => weekOf(n) <= p.to);
const HM = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/* ---------- plan of a day, in the order a teacher would run it ---------- */
const filmDays = n => [2, 5, 6].includes((n - 1) % 7);
function filmOf(n) { const f = FILMS[weekOf(n) - 1], part = [2, 5, 6].filter(x => x <= (n - 1) % 7).length || 1; return { f, part }; }
function tasks(n) {
  const wd = (n - 1) % 7, p = title(n), h = conf().hours;
  const a = [
    ['warm', "So'zlar", G.ofDay(n).length ? "8 yangi so'z, ilmoq va o'yin bilan" : "O'rganilgan so'zlarni takrorlash", 15, 1],
    ['listen', 'Tinglash', text(n, 'listen')?.t || 'Mavzuga oid audio va 5 savol', 15, 1],
    ['shadow', 'Ohang va talaffuz', 'Gaplarni ustoz ohangida qaytarasiz', 15, 1],
    ['grammar', 'Grammatika', p.g, 20, 1],
    ['read', "O'qish", text(n, 'read')?.t || 'Mavzuga oid matn va 5 savol', 15, 1],
    ['video', 'Qisqa video', videoOf(n)[1], 10, 2],
    ['talk', 'Artur bilan suhbat', 'Bitta tugma, istalgan mavzu', 30, 1],
    ['write', 'Yozish', p.w, 20, 1],
    ['paper', "Qog'ozda", PAPER[wd][0], 15, 2],
    ...(filmDays(n) ? [['film', 'Kino', filmOf(n).f.t + `, ${filmOf(n).part}-qism`, 40, 2]] : []),
    ...(wd === 4 ? [['uni', 'Chet elga tayyorgarlik', UNI[weekOf(n) - 1][0], 20, 2]] : []),
    ['talk2', 'Kechki suhbat', 'Kuningizni inglizcha aytib bering', 20, 3],
    ['errors', 'Xatolar daftari', "Eski xatolarni to'g'ri variantda ayting", 10, 3]
  ];
  return a.map(([k, t, s, m, lv]) => ({ k, t, s, m, extra: lv > h - 1 }));
}
const TASKNAME = { warm: "So'zlar", listen: 'Tinglash', shadow: 'Ohang va talaffuz', grammar: 'Grammatika', read: "O'qish", input: "O'qish", video: 'Qisqa video', talk: 'Artur bilan suhbat', write: 'Yozish', paper: "Qog'ozda", film: 'Kino', uni: 'Chet elga tayyorgarlik', talk2: 'Kechki suhbat', errors: 'Xatolar daftari' };
const COACH = [['speaking', 'Gapirish', ['talk', 'shadow', 'talk2'], 'mic'], ['listening', 'Tinglash', ['listen', 'video', 'film'], 'listen'], ['reading', "O'qish", ['read', 'uni'], 'read'], ['writing', 'Yozish', ['write', 'paper'], 'write'], ['grammar', 'Qoida', ['grammar', 'errors'], 'grammar'], ['vocabulary', "So'z", ['warm'], 'warm']];
function title(n) { const l = LESSONS[n - 1], { d, w } = planOf(n); return l ? { t: l.t, q: l.q, g: l.gt, w: l.w, d: [l.t, l.q, l.gt, l.w], wk: w } : { t: d[0], q: d[1], g: d[2], w: d[3], d, wk: w }; }
const prog = n => { const a = tasks(n).filter(x => !x.extra); return { done: a.filter(x => isDone(n, x.k)).length, all: a.length }; };
const active = n => Object.values(S.done[n] || {}).some(v => v > 0);
function streak() { let n = today(), c = 0; if (!active(n)) n--; while (n > 0 && active(n)) { c++; n--; } return c; }


/* ---------- today ---------- */
const words = s => I.t(s).split(' ').map((w, i) => `<span class="word"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
const SHORT = ['Ya', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'];
const picture = (img, foc) => `<div class="frame"><div data-living="${img}" data-foc="${foc}" data-drift=".1" data-fade="1"></div></div>`;
function vToday(n) {
  const t = today(), p = title(n), pr = prog(n), before = dayNumber() < 1, ts = tasks(n), core = ts.filter(x => !x.extra), open = core.filter(x => !isDone(n, x.k)), left = open.reduce((a, x) => a + x.m, 0), nx = open[0], Q = QUOTES[(n - 1) % QUOTES.length], w0 = Math.floor((n - 1) / 7) * 7 + 1, g = gameOf(n);
  const coaches = COACH.map(([k, u, l, i]) => { const a = core.filter(x => l.includes(x.k)), m = a.reduce((s, x) => s + x.m, 0), d = a.filter(x => isDone(n, x.k)).reduce((s, x) => s + x.m, 0); return { h: '#mashq-' + k, t: u, m, i, k: hue(k), v: m ? d / m : 0 }; }), more = ts.filter(x => x.extra);
  const stop = (x, i) => { const d = isDone(n, x.k), y = x === nx; return `<li class="${hue(x.k)} ${d ? 'done' : ''} ${y ? 'nextup' : ''}" style="--i:${i}"><a href="#kun-${n}-${x.k}"><span class="stop">${icon(d ? 'tick' : { talk: 'mic', talk2: 'talk', errors: 'flip' }[x.k] || x.k)}</span><span><b>${esc(x.t)}</b>${y ? `<small>${esc(x.s)}</small>` : ''}</span><time data-k="${x.k}">${x.m} daq</time></a></li>`; };
  main.innerHTML = `<header class="hero"><div class="in"><nav class="days" aria-label="Hafta">${Array.from({ length: 7 }, (_, i) => w0 + i).map(d => { const on = d <= TOTAL, q = on ? prog(d) : { done: 0, all: 1 }, D = dateOf(d); return `<a ${on ? `href="#kun-${d}"` : ''} class="${d === t ? 'cur' : d === n ? 'see' : ''} ${on ? '' : 'off'}" style="--v:${q.done / q.all}"><span>${SHORT[D.getDay()]}</span><b>${D.getDate()}</b></a>`; }).join('')}</nav>
<div class="dayline"><h1>${words(`${n}-kun`)}</h1>${streak() ? `<span class="pills" role="img" aria-label="${streak()} kun ketma-ket">${icon('flame')}${streak()}</span>` : ''}</div>
<div class="bits" role="img" aria-label="${pr.done}/${pr.all} bajarildi">${core.map((x, i) => `<i class="${isDone(n, x.k) ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div>
<div class="begin">${nx ? `<a class="big sunny" href="#dars-${n}">${icon('play')}<span>${pr.done ? 'Davom etish' : 'Darsni boshlash'}</span></a><span class="t" id="eta">${span(left)}</span>` : `<a class="big sunny" href="#mashq">${icon('tick')}<span>Hammasi bajarildi</span></a>`}</div></div>${Train.html(coaches)}</header>
<div class="body"><div class="split"><section><h2>Bosqichlar</h2><ol class="stations run">${core.map(stop).join('')}</ol>${more.length ? `<h2>Vaqt qolsa</h2><ol class="stations">${more.map(stop).join('')}</ol>` : ''}</section>
<aside><h2>O'yin</h2><a class="gcard ${g.id}" href="#oyin-${g.id}"><b>${esc(g.t)}</b><small>${esc(g.d)}</small></a><h2>Video</h2>${yt(videoOf(n))}${S.err.length ? `<h2>Oxirgi xatongiz</h2><a class="card" style="display:block;text-decoration:none" href="#xatolar"><span class="fix err" style="margin:0"><s lang="en">${esc(S.err.at(-1).bad)}</s><b lang="en">${esc(S.err.at(-1).good)}</b></span></a>` : ''}</aside></div></div>
<section class="quote">${picture('valley', '.76,.5')}<blockquote><p lang="en">${esc(Q[0])}</p><footer><b>${esc(Q[1])}</b>. <span>${esc(Q[3])}</span></footer></blockquote></section>`;
  Train.start(main); times();
}
const span = m => m < 60 ? `${m} daq` : m % 60 ? `${m / 60 | 0} soat ${m % 60} daq` : `${m / 60} soat`;
// Real clock times beside today's open stages: what starts when, if you begin now.
function times() { const l = $('.stations'), n = shown; if (!l || n !== today()) return; let t = Date.now(); for (const x of tasks(n).filter(x => !x.extra && !isDone(n, x.k))) { const e = $(`time[data-k=${x.k}]`, l); if (e) e.innerHTML = `${HM(new Date(t))}<small>${x.m} daq</small>`; t += x.m * 6e4; } }

/* ---------- guided lesson: one stage leads to the next ---------- */
let run = +sessionStorage.getItem('speakwell-run') || 0, shown = 0;
const setRun = n => { run = n; try { sessionStorage.setItem('speakwell-run', n); } catch { } };
const steps = n => tasks(n).filter(x => !x.extra);
const nextOf = (n, k) => { const s = steps(n), i = s.findIndex(x => x.k === k); return s.slice(i + 1).find(x => !isDone(n, x.k)) || s.find(x => x.k !== k && !isDone(n, x.k)); };
const bar = (n, k) => run !== n ? '' : `<div class="runbar"><a href="#kun-${n}" aria-label="Darsdan chiqish">${icon('back')}</a><ol aria-hidden="true">${steps(n).map(x => `<li class="${x.k === k ? 'cur' : isDone(n, x.k) ? 'done' : ''}"></li>`).join('')}</ol><span>${steps(n).findIndex(x => x.k === k) + 1}/${steps(n).length}</span></div>`;
function vRunEnd(n) {
  setRun(0); const m = steps(n).reduce((a, x) => a + x.m, 0), e = S.err.filter(x => x.day === n).slice(-3), nx = n < TOTAL ? title(n + 1) : null;
  main.innerHTML = `<div class="page"><h1>${n}-kun bosib o'tildi</h1>${picture('city', '.74,.5')}<div class="card runoff"><div class="facts"><div><b data-count="${m}">${m}</b><span>daqiqa</span></div><div><b data-count="${G.ofDay(n).length}">${G.ofDay(n).length}</b><span>yangi so'z</span></div><div><b data-count="${streak()}">${streak()}</b><span>kun ketma-ket</span></div></div>${nx ? `<p>Ertaga: <b>${esc(nx.t)}</b>, ${esc(nx.g)}.</p>` : ''}<a class="big" href="#bugun">Bugungi sahifa</a></div>${e.length ? `<h2>Bugun tuzatilgan xatolar</h2>${e.map(f => `<div class="fix"><s lang="en">${esc(f.bad)}</s><b lang="en">${esc(f.good)}</b><span>${esc(f.why)}</span></div>`).join('')}` : ''}</div>`; fx.count(main);
}

/* ---------- lesson pages ---------- */
const frame = (n, k, t, sub, body, noDone) => { const d = isDone(n, k), nx = run === n && nextOf(n, k); main.innerHTML = `${bar(n, k)}<div class="page">${run === n ? '' : `<a class="back" href="#kun-${n}">${icon('back')}${n}-kun</a>`}<div class="thead"><h1>${esc(t)}</h1>${sub ? `<p class="lead">${esc(sub)}</p>` : ''}</div>${body}${noDone ? '' : `<div class="finish">${run === n ? `<button class="big" data-next-step="${k}" data-n="${n}">${nx ? `Keyingisi: ${esc(nx.t)}` : 'Darsni yakunlash'}${icon('next')}</button>` : `<button class="${d ? 'line' : 'big'}" data-done="${k}" data-n="${n}">${d ? 'Bajarildi. Belgini olib tashlash' : 'Bajarildi'}</button>`}</div>`}</div>`; };
function needLesson(n, k, t) {
  if (lesson(n)) return true; const p = title(n);
  frame(n, k, t, p.t, `<div class="note"><p>Bu kunning mavzusi tayyor, darsning o'zini esa Artur siz uchun yozib beradi: gaplar, qoida, mashq, 8 so'z va matn. Taxminan bir daqiqa ketadi va saqlanib qoladi.</p><ul><li>Savol: <b lang="en">${esc(p.q)}</b></li><li>Grammatika: ${esc(p.g)}</li></ul><button class="big" data-make="${n}">Darsni tayyorlash</button><p class="hint" id="mk" role="status">${AI.canAsk() ? '' : esc(AI.explain({ code: 'none' }))}</p></div>`, true); return false;
}
const okLesson = l => l && [l.s, l.g, l.e, l.v, l.p, l.words].every(a => Array.isArray(a) && a.length > 2) && l.e.every(e => e.length >= 3 && typeof e[1] === 'string') && l.words.every(w => w.length === 5 && w.every(x => typeof x === 'string')) && [l.text, l.listen].every(t => Array.isArray(t?.b) && Array.isArray(t?.q) && t.q.every(q => q[0] === 'gap' ? typeof q[3] === 'string' : Array.isArray(q[2]) && Number.isInteger(q[3]) && q[3] < q[2].length));
async function makeLesson(n, b) {
  b.disabled = true; $('#mk').textContent = 'Artur darsni yozyapti…'; const h = location.hash;
  try { const p = title(n), l = await AI.askJson(AI.lessonPrompt({ d: p.d, w: p.wk }, n)); if (!okLesson(l)) throw Error('shape'); Object.assign(l, { t: p.t, q: p.q, gt: p.g, w: p.w }); S.gen[n] = l; const ks = Object.keys(S.gen); if (ks.length > 40) delete S.gen[ks[0]]; save('gen'); if (location.hash === h) route(); else toast(`${n}-kun darsi tayyor`); }
  catch (e) { b.disabled = false; $('#mk') && ($('#mk').textContent = e.message === 'shape' ? "Dars to'liq chiqmadi. Yana bir marta bosing." : AI.explain(e)); }
}
const sayLine = (n, i, slow) => { const r = slow ? .75 : 1, t = n <= 7 ? T7[n - 1] : T7['d' + n]; return t ? V.play('d' + n, t[i][0], t[i][1] + .08, r) : V.speak(lesson(n).s[i], slow ? .8 : 1); };
let slow = false, recs = {}, stopRec = null;
function pShadow(n) {
  if (!needLesson(n, 'shadow', 'Ohang va talaffuz')) return; const l = lesson(n), show = S.ans[n]?.show; recs = {};
  frame(n, 'shadow', l.t, l.q, `<ol class="steps"><li><span>Matnsiz 2 marta tinglang.</span></li><li><span>Matnni ochib, har gapni 3 marta xuddi shu ohangda qaytaring.</span></li><li><span>O'zingizni yozib, namuna bilan solishtiring.</span></li></ol><div class="row"><button class="big" data-all="${n}">${icon('play')}Hammasi</button><button class="line" data-show="${n}">${show ? 'Matnni yashirish' : "Matnni ko'rsatish"}</button><button class="line" data-slow aria-pressed="${slow}">${slow ? 'Sekin' : 'Oddiy tezlik'}</button></div>
<div class="sents ${show ? '' : 'hid'}">${l.s.map((x, i) => `<div><button class="round" data-line="${i}" data-n="${n}" aria-label="${i + 1}-gapni eshitish">${icon('play')}</button><p lang="en">${esc(x)}</p><button class="round rec" data-rec="${i}" aria-label="${i + 1}-gapni yozib olish">${icon('mic')}</button></div>`).join('')}</div>
${l.v?.length ? `<h2>Tayyor iboralar</h2><dl>${l.v.map(v => `<div><dt lang="en">${esc(v[0])}</dt><dd translate="no">${esc(v[1])}</dd></div>`).join('')}</dl>` : ''}`);
}
function pGrammar(n) {
  if (!needLesson(n, 'grammar', 'Grammatika')) return; const l = lesson(n), a = (S.ans[n] ??= {}), x = (a.x ??= {});
  frame(n, 'grammar', l.gt, '', `<ul class="rules">${l.g.map(g => `<li>${esc(g)}</li>`).join('')}</ul>${l.fix?.length ? `<h2>Ko'p uchraydigan xatolar</h2>${l.fix.map(f => `<div class="fix"><s lang="en">${esc(f[0])}</s><b lang="en">${esc(f[1])}</b><span>${esc(f[2])}</span></div>`).join('')}` : ''}
<h2>Mashq</h2><form id="ex" data-n="${n}">${l.e.map((e, i) => `<div class="ex"><label for="x${i}" lang="en">${i + 1}. ${esc(e[0])}</label><input id="x${i}" data-x="${i}" value="${esc(x[i] || '')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><output id="o${i}"></output></div>`).join('')}<div class="row"><button class="big">Tekshirish</button><strong id="sc" role="status"></strong></div></form>`);
  if (a.c) checkEx(n);
}
function checkEx(n, by) {
  const l = lesson(n), x = S.ans[n].x; let ok = 0; const bad = [];
  l.e.forEach((e, i) => { const r = right(e[1], x[i]), o = $('#o' + i); if (r) ok++; else if (x[i]) bad.push({ bad: e[0].replace(/ ?___.*?(?=[a-z.?!,]|$)/i, m => ' ' + x[i] + ' ').trim(), good: e[1].split('|')[0] + ' : ' + e[0], why: e[2] }); o.className = r ? 'ok' : 'no'; o.textContent = r ? "To'g'ri. " + e[2] : `Javob: ${e[1].split('|')[0]}. ${e[2]}`; });
  $('#sc').textContent = `${ok} / ${l.e.length}`; S.ans[n].c = 1; S.ans[n].score = ok; save('ans'); if (by) { addErrors(bad, n); if (ok >= l.e.length * .75 && !isDone(n, 'grammar')) { mark(n, 'grammar'); toast('Grammatika bajarildi'); } }
}
const bars = Array.from({ length: 34 }, (_, i) => `<i style="--h:${(.25 + .75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53))).toFixed(2)}"></i>`).join('');
function pText(n, m) {
  const L = m === 'listen', z = slot(n, m); if (!needLesson(n, m, L ? 'Tinglash' : "O'qish")) return; const t = text(n, m), a = (S.ans[n] ??= {}), q = (a['q' + z] ??= {}), open = !L || a['qc' + z];
  frame(n, m, t.t, L ? 'Matnsiz ikki marta tinglang. Matn tekshirgandan keyin ochiladi.' : "Lug'atsiz o'qing. Notanish so'zni gap ichidan toping.", `<div class="player"><button class="big" data-text="${n}" data-m="${m}" aria-label="Tinglash">${icon('play')}</button><div class="wave" aria-hidden="true">${bars}</div></div>
<article class="read card" lang="en" ${open ? '' : 'hidden'}>${t.b.map(p => `<p>${esc(p)}</p>`).join('')}</article>
<h2>Savollar</h2><form id="qs" data-n="${n}" data-m="${m}">${t.q.map((k, i) => `<fieldset><legend lang="en">${i + 1}. ${esc(k[1])}</legend>${k[0] === 'gap' ? `<input id="q${i}" data-q="${i}" value="${esc(q[i] ?? '')}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${i + 1}-savol javobi">` : `<div class="opts" lang="en">${k[2].map((o, j) => `<label><input type="radio" id="q${i}-${j}" name="q${i}" data-q="${i}" value="${j}" ${String(q[i]) === String(j) ? 'checked' : ''}>${esc(o)}</label>`).join('')}</div>`}<output id="r${i}"></output></fieldset>`).join('')}<div class="row"><button class="big">Tekshirish</button><strong id="sc" role="status"></strong></div></form>`);
  if (a['qc' + z]) checkQ(n, m);
}
function checkQ(n, m, by) {
  const t = text(n, m), a = S.ans[n], z = slot(n, m), q = a['q' + z]; let ok = 0;
  t.q.forEach((k, i) => { const r = k[0] === 'gap' ? right(k[3], q[i]) : String(q[i]) === String(k[3]); if (r) ok++; const o = $('#r' + i); o.className = r ? 'ok' : 'no'; o.textContent = r ? "To'g'ri" : 'Javob: ' + (k[0] === 'gap' ? k[3].split('|')[0] : k[2][k[3]]); });
  $('#sc').textContent = `${ok} / ${t.q.length}`; a['qc' + z] = 1; a['qs' + z] = ok; save('ans'); $('.read').hidden = false; if (by && !isDone(n, m)) { mark(n, m); toast(`${ok}/${t.q.length}. Bajarildi`); }
}
const writeBox = n => { const w = (S.wr[n] ??= { text: '' }); return `<label class="f"><span>Inglizcha yozing. Tarjimon ishlatmang.</span><textarea id="wr" data-wr="${n}" spellcheck="false" lang="en">${esc(w.text)}</textarea></label><p class="hint"><span id="wc"></span></p><div class="row"><button class="big" data-check="${n}">Arturga tekshirtirish</button></div><p id="ws" role="status"></p><div id="fb"></div>`; };
const writeUp = n => { count(); if (S.wr[n].fb) showFb(S.wr[n].fb); };
function pWrite(n) { frame(n, 'write', 'Yozish', title(n).w, writeBox(n)); writeUp(n); }
function vEssay(i) { const e = L.ESSAYS[i]; if (!e) return go('mashq-w-essay'); main.innerHTML = `<div class="page"><a class="back" href="#mashq-w-essay">${icon('back')}Insho va xat</a><div class="thead"><h1>${esc(e[0])}</h1></div><div class="card" lang="en">${esc(e[1])}</div>${writeBox('e' + i)}</div>`; writeUp('e' + i); }
const count = () => { const e = $('#wr'); if (e) $('#wc').textContent = (e.value.trim() ? e.value.trim().split(/\s+/).length : 0) + " so'z"; };
const showFb = f => $('#fb').innerHTML = `<section class="fbk"><div class="band"><b>${esc(f.band)}</b><span>taxminiy ball, rasmiy emas</span></div><p>${esc(f.good)}</p>${(f.errors || []).map(e => `<div class="fix"><s lang="en">${esc(e.bad)}</s><b lang="en">${esc(e.good)}</b><span>${esc(e.why)}</span></div>`).join('')}<details><summary>Ravon variant</summary><p lang="en">${esc(f.rewrite)}</p></details><p><b>Keyingi safar:</b> ${esc(f.next)}</p></section>`;
async function checkWriting(n, b) {
  const t = S.wr[n]?.text.trim(); if (!t || t.split(/\s+/).length < 15) return $('#ws').textContent = "Kamida 15 so'z yozing."; b.disabled = true; $('#ws').textContent = "Artur o'qiyapti…";
  try { const f = await AI.askJson(AI.writingPrompt(String(n)[0] === 'm' ? Lib.taskOf(+n.slice(1)) : String(n)[0] === 'e' ? L.ESSAYS[String(n).slice(1)][1] : title(n).w, t)); S.wr[n].fb = f; save('wr'); addErrors(f.errors || [], +n || today()); if (String(n)[0] === 'm') L.score('mw' + n.slice(1), Math.min(1, (+f.band || 0) / 9)); else if (String(n)[0] === 'e') L.score('w-essay', Math.min(1, (+f.band || 0) / 7)); else mark(n, 'write'); if ($('#fb') && $('#wr')?.dataset.wr == n) { showFb(f); $('#ws').textContent = ''; } } catch (e) { if ($('#ws')) $('#ws').textContent = AI.explain(e); } b.disabled = false;
}
// Inside Claude a page may not frame YouTube, so there a video is a plain link; elsewhere it opens in place.
const yt = v => { const x = `<span class="disc">${icon('play')}</span><b lang="en">${esc(v[1])}</b><time>${v[2] ? mmss(v[2]) : ''}</time>`, u = `https://www.youtube.com/watch?v=${v[0]}`; return IN_CLAUDE ? `<a class="vlink" href="${u}" target="_blank" rel="noopener">${x}</a>` : `<div><button class="vlink" data-play="${v[0]}">${x}</button></div>`; };
const ol = a => `<ol class="steps">${a.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`;
function pVideo(n) {
  const again = seenBefore(n), a = videoOf(n), b = MINI[(n - 1) % MINI.length];
  frame(n, 'video', 'Qisqa video', '', `<h2>${again ? "Ikkinchi ko'rish: endi subtitrsiz" : 'Asosiy video'}</h2>${yt(a)}<h2>Isitish uchun bir daqiqalik qoida</h2>${yt(b)}<h2>Qanday ko'rasiz</h2>${ol(["Birinchi marta to'xtatmasdan, subtitrsiz.", 'Ikkinchi marta inglizcha subtitr bilan, 5 ta ibora yozing.', 'Arturga videoni 1 daqiqada aytib bering.'])}<div class="row"><a class="line btn" href="#artur-video-${n}">Arturga aytib berish</a><a class="line btn" href="#video">Barcha videolar</a></div>`);
}
function pPaper(n) { const p = PAPER[(n - 1) % 7]; frame(n, 'paper', p[0], "Telefonni chetga qo'ying. Qo'lda yozilgan narsa uzoqroq esda qoladi.", `<div class="sheet"><p>${esc(p[1])}</p>${G.ofDay(n).length ? `<p lang="en"><b>${G.ofDay(n).map(x => esc(x.w[0])).join(', ')}</b></p>` : ''}<p>Qoida: ${esc(title(n).g)}</p></div><div class="timer"><div class="dial"><b id="tm">15:00</b></div><button class="big" data-timer="900">Vaqtni boshlash</button></div>`); }
function pFilm(n) {
  const { f, part } = filmOf(n);
  frame(n, 'film', f.t, `${f.y}, ${f.k}`, `<div class="card"><p>${esc(f.why)}</p><p><b>Bugun ${part}/${f.n}-qism, taxminan 40 daqiqa.</b> O'zingizda bor rasmiy onlayn kinoteatrdan toping.</p></div>${ol(["Inglizcha ovoz va inglizcha subtitr bilan ko'ring.", '3 ta jonli iborani yozib oling.', "Bitta sahnani to'xtatib, qahramon ohangida qaytaring."])}<a class="line btn" href="#artur-film-${n}">Film haqida gaplashish</a><h2>Ko'rish tartibi</h2><ol class="films">${FILMS.map(x => `<li class="${x === f ? 'cur' : ''}"><b lang="en">${esc(x.t)}</b> ${x.y}, ${esc(x.k)}</li>`).join('')}</ol>`);
}
const LINKS = [["El-yurt umidi", "https://eyuf.uz"], ["DAAD", "https://www.daad.de/en/"], ["Stipendium Hungaricum", "https://stipendiumhungaricum.hu"], ["Erasmus+", "https://erasmus-plus.ec.europa.eu"], ["QS reytingi", "https://www.topuniversities.com"], ["THE reytingi", "https://www.timeshighereducation.com"], ["IELTS rasmiy namunalar", "https://ielts.org/take-a-test/preparation-resources/sample-test-questions"]];
function pUni(n) { const u = UNI[weekOf(n) - 1]; frame(n, 'uni', u[0], "Chet elga tayyorgarlik, haftada bir qadam", `<div class="sheet"><p>${esc(u[1])}</p></div><p>Talab va muddatlar har yili o'zgaradi, faqat rasmiy sahifaga ishoning.</p><h2>Rasmiy manbalar</h2><ul>${LINKS.map(l => `<li><a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a></li>`).join('')}</ul><h2>Barcha qadamlar</h2><ol class="films">${UNI.map((x, i) => `<li class="${i === weekOf(n) - 1 ? 'cur' : ''}"><b>${esc(x[0])}</b></li>`).join('')}</ol>`); }
function pWarm(n) {
  const fresh = G.ofDay(n), d = G.due().filter(x => x.d !== n).slice(0, 8); if (!fresh.length && !d.length) return needLesson(n, 'warm', "So'zlar");
  main.innerHTML = `${bar(n, 'warm')}<div class="page">${run === n ? '' : `<a class="back" href="#kun-${n}">${icon('back')}${n}-kun</a>`}<div id="g"></div></div>`; const f = () => run === n ? advance(n, 'warm') : go('kun-' + n); f.mark = () => mark(n, 'warm');
  G.run($('#g'), [...G.round(fresh, true), ...(d.length ? G.round(d).slice(0, 10) : [])], `So'zlar`, f);
}
const dayTalk = (n, k) => { const p = title(n); T.vTalk(main, k === 'day' ? { n, k, brief: `${p.t}: "${p.q}"`, hint: p.q, back: 'kun-' + n } : k === 'free' ? { n, k, brief: 'how their day went, what they did and what they plan for tomorrow', back: 'kun-' + n } : { n, k, brief: k === 'video' ? `the short video the student has just watched: "${videoOf(n)[1]}"; ask them to retell it` : `the film "${filmOf(n).f.t}"; avoid spoilers beyond part ${filmOf(n).part} of ${filmOf(n).f.n}`, hint: k === 'video' ? 'Tell me about the video you have just watched.' : 'Tell me what you think of the film so far.', back: `kun-${n}-${k}` }); };
const TASK = { warm: pWarm, shadow: pShadow, talk: n => dayTalk(n, 'day'), talk2: n => dayTalk(n, 'free'), grammar: pGrammar, listen: n => pText(n, 'listen'), read: n => pText(n, 'read'), write: pWrite, video: pVideo, paper: pPaper, film: pFilm, uni: pUni, errors: n => vErrors(n) };
async function advance(n, k) { if (!isDone(n, k)) mark(n, k); const x = tasks(n).find(t => t.k === k), nx = nextOf(n, k); await fx.stamp({ title: x.t, sub: `${n}-kun, ${HM(new Date())}`, note: nx ? `Keyingisi: ${nx.t}` : 'Bugungi dars tugadi' }); go(nx ? `kun-${n}-${nx.k}` : `yakun-${n}`); }

/* ---------- words, plan, errors, settings ---------- */
function vWords() {
  const s = G.stats(), d = G.deck();
  main.innerHTML = `<div class="page wide"><a class="back" href="#mashq-vocabulary">${icon('back')}Vocabulary</a><h1>So'zlar</h1><p class="lead">Dastur so'zni unutay deganingizda qaytaradi.</p><div class="stats"><div><b data-count="${s.met}">${s.met}</b><span>tanish so'z</span></div><div><b data-count="${s.strong}">${s.strong}</b><span>mustahkam</span></div><div><b data-count="${s.due}">${s.due}</b><span>bugun takror</span></div></div><div id="g"></div>
<div class="skills" id="gm">${[['due', 'Bugungi takror', s.due ? s.due + " so'z kutmoqda" : "Hozircha takror yo'q", 'clock'], ['case', 'Detektiv ishi', "So'zlarni topib, sirni oching", 'read'], ['pairs', 'Juftlik poygasi', set.best ? `Rekord: ${set.best} soniya` : '6 juftlik, vaqtga', 'warm']].map(g => `<button class="skill" data-game="${g[0]}" ${g[0] === 'due' && !s.due ? 'disabled' : ''}>${icon(g[3])}<div><b>${g[1]}</b><span>${g[2]}</span></div>${icon('next')}</button>`).join('')}</div>
<h2>Mening so'zlarim</h2><input id="find" type="search" placeholder="Shu ro'yxatdan qidirish" aria-label="So'z qidirish"><div id="dict">${dict(d, '')}</div><p><a href="#lugat">Istalgan so'zni lug'atdan qidirish</a></p></div>`; fx.count(main);
}
const dict = (d, q) => { const a = d.filter(x => !q || (x.w[0] + x.w[2]).toLowerCase().includes(q.toLowerCase())).reverse().slice(0, 80); return a.map(x => `<details><summary><b lang="en">${esc(x.w[0])}</b><span translate="no">${esc(x.w[2])}</span><i class="lv" style="--l:${S.srs[x.w[0]]?.b || 0}"></i></summary><p lang="en">${esc(x.w[3])}</p>${x.w[4] ? `<p>${esc(x.w[4])}</p>` : ''}<button class="line" data-word="${esc(x.w[0])}">${icon('play')}Eshitish</button></details>`).join('') || "<p>Bunday so'z hali yo'q.</p>"; };
function game(k) {
  const el = $('#g'), list = k === 'due' ? G.due().slice(0, 10) : G.mix(8); $('#gm').hidden = true; const end = () => vWords();
  k === 'pairs' ? G.pairs(el, list, end) : G.run(el, G.round(list.sort(() => Math.random() - .5).slice(0, 8)), k === 'due' ? 'Bugungi takror' : 'Detektiv ishi', end); el.scrollIntoView({ block: 'start' });
}
const MONTH = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
function vPlan() {
  const t = today(), ms = []; for (let n = 1; n <= TOTAL; n++) { const d = dateOf(n), k = d.getFullYear() * 12 + d.getMonth(); if (ms.at(-1)?.k !== k) ms.push({ k, d, ns: [] }); ms.at(-1).ns.push(n); }
  main.innerHTML = `<div class="page wide"><h1>28-dekabrdan 28-aprelgacha</h1><p class="lead">${dayNumber() < 1 ? 'Ertaga boshlanadi.' : `Bugun ${t}-kun, ${dateText(t)}. Marragacha ${TOTAL - t} kun.`}</p>
<div class="months">${ms.map(m => { const from = m.d.getDate() - (m.d.getDay() + 6) % 7, skip = Math.max(0, from - 1), first = new Date(m.d.getFullYear(), m.d.getMonth(), 1 + skip), pad = (first.getDay() + 6) % 7, len = new Date(m.d.getFullYear(), m.d.getMonth() + 1, 0).getDate(), by = Object.fromEntries(m.ns.map(n => [dateOf(n).getDate(), n])); return `<section class="month"><h2>${MONTH[m.d.getMonth()]}<small>${m.d.getFullYear()}</small></h2><div class="grid7">${['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'].map(x => `<span>${x}</span>`).join('')}${'<em></em>'.repeat(pad)}${Array.from({ length: len - skip }, (_, j) => { const i = j + skip, n = by[i + 1]; if (!n) return `<em>${i + 1}</em>`; const p = prog(n), v = p.done / p.all; return `<a href="#kun-${n}" style="--v:${v}" class="${v >= 1 ? 'full' : ''} ${n === t ? 'cur' : ''}" aria-label="${dateText(n)}, ${n}-kun, ${p.done}/${p.all}">${i + 1}</a>`; }).join('')}</div></section>`; }).join('')}</div>
<div class="card" style="margin-top:56px"><h2>Marrada nima bo'ladi</h2><p>Hozir taxminan B1. Kuniga 3–4 soat uzilishsiz ishlasangiz, 28-aprelga real mo'ljal <b>B2, taxminan 6,0</b>. Bu taxmin, kafolat emas. 7,5–8 keyingi bosqich, unga yana kamida 8–12 oy kerak bo'ladi.</p></div>
${PHASES.map((p, i) => `<section class="phase"><h2>${p.t}</h2><p class="lead">${p.goal}</p>${WEEKS.slice(p.from - 1, p.to).map((w, j) => { const k = p.from + j, a = (k - 1) * 7 + 1, ds = Array.from({ length: Math.min(7, TOTAL - a + 1) }, (_, x) => a + x); return `<details ${weekOf(t) === k ? 'open' : ''}><summary><b>${esc(w.t)}</b><span>${dateText(a)} – ${dateText(ds.at(-1))}</span></summary><p>${esc(w.can)}.</p><ol>${ds.map(d => `<li><a href="#kun-${d}"><b>${dateText(d)}, ${dayName(d)}</b><span>${esc(title(d).t)}: ${esc(title(d).g)}</span></a></li>`).join('')}</ol></details>`; }).join('')}</section>`).join('')}
<section><h2>Kitoblar</h2><ul>${BOOKS.map(b => `<li><b lang="en">${esc(b[0])}</b>, ${esc(b[1])}, ${b[2]}</li>`).join('')}</ul></section></div>`;
}
function vErrors(n) {
  const a = [...S.err].reverse(); main.innerHTML = `${n ? bar(n, 'errors') : ''}<div class="page">${n ? `<a class="back" href="#kun-${n}">${icon('back')}${n}-kun</a>` : ''}<h1>Xatolar daftari</h1><p class="lead">${a.length ? "To'g'ri variantni ovoz chiqarib ayting. Endi xato qilmaydigan bo'lsangiz, o'chirib tashlang." : "Hozircha bo'sh. Suhbat, yozish va mashqdagi xatolar o'zi shu yerga tushadi."}</p>${a.map(e => `<div class="fix big1"><s lang="en">${esc(e.bad)}</s><b lang="en">${esc(e.good)}</b><span>${esc(e.why)}</span><button class="line" data-forget="${e.id}">O'zlashtirdim</button></div>`).join('')}${n ? `<div class="finish"><button class="big" ${run === n ? 'data-next-step' : 'data-done'}="errors" data-n="${n}">Bajarildi</button></div>` : ''}</div>`;
}
function vKey() {
  main.innerHTML = `<div class="page"><a class="back" href="#sozlama">${icon('back')}Profil</a><h1>Artur ovozini yoqish</h1><p class="lead">Bir marta qilinadi. Bepul, karta so'ralmaydi. Limit tugasa, Artur o'zi zaxiraga o'tadi.</p>${ol(['<a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> sahifasini oching va Google hisobingiz bilan kiring.', 'Tayyor kalitingizdan nusxa oling. Kalit bo\'lmasa, "Create API key" tugmasini bosing.', 'Shu yerga qaytib, pastga qo\'ying va saqlang.'])}<label class="f"><span>Gemini API kaliti</span><input id="gk" type="password" value="${AI.key.get() ? '••••••••••••' : ''}" autocomplete="off"></label><button class="big" data-key>Saqlash va gaplashish</button><p class="hint" style="margin-top:20px">Kalit faqat shu qurilmada saqlanadi. Bepul tarifda Google suhbatlardan mahsulotini yaxshilash uchun foydalanishi mumkin, shaxsiy sirlarni aytmang.</p></div>`;
}
/* ---------- routing and events ---------- */
let tmr = 0, seen = '';
const TABS = ['bugun', 'mashq', 'artur', 'reja', 'sozlama'];
function route() { const was = seen || 'bugun', h = seen = decodeURIComponent(location.hash.slice(1)) || 'bugun', depth = x => x.split('-').length, a = TABS.indexOf(was), b = TABS.indexOf(h); return fx.swap(draw, was !== h && (a >= 0 && b >= 0 ? b < a : depth(h) < depth(was))); }
const steps5 = () => $('#nav').style.setProperty('--step', $('#nav a').offsetWidth + 'px'); addEventListener('resize', steps5);
function draw() {
  V.hush(); clearInterval(tmr); T.leave(); Play?.leave(); shown = 0; const root = document.documentElement.classList, h = decodeURIComponent(location.hash.slice(1)), t = today(); let m, tab = 'bugun'; Lib.leave(); root.remove('solo', 'bare');
  if (!Me.inside() ) { root.add('bare'); Me.vDoor(main); mount(main); return scrollTo(0, 0); }
  if ((m = h.match(/^kun-(\d+)(?:-(\w+))?$/)) && +m[1] >= 1 && +m[1] <= TOTAL) { const n = +m[1], k = m[2] === 'input' ? 'read' : m[2]; if (k && TASK[k]) { if (run && run !== n) setRun(0); TASK[k](n); } else { setRun(0); shown = n; vToday(n); } if (/^talk/.test(k)) tab = 'artur'; }
  else if ((m = h.match(/^dars-(\d+)$/)) && +m[1] >= 1 && +m[1] <= TOTAL) { const n = +m[1], x = steps(n).find(s => !isDone(n, s.k)); setRun(n); history.replaceState(null, '', '#' + (x ? `kun-${n}-${x.k}` : `yakun-${n}`)); seen = location.hash.slice(1); return draw(); }
  else if ((m = h.match(/^yakun-(\d+)$/))) vRunEnd(Math.min(TOTAL, +m[1]) || t);
  else if ((m = h.match(/^artur(?:-(\w+)-(\d+))?$/))) { const n = Math.min(TOTAL, +m[2] || t); dayTalk(n, /^(video|film)$/.test(m[1]) ? m[1] : 'day'); tab = 'artur'; }
  else if ((m = h.match(/^oyin(?:-(\w+))?$/))) { vPlay(m[1]); tab = 'mashq'; }
  else if (h === 'mashq') { L.vHome(main); tab = h; } else if ((m = h.match(/^mashq-(.+)$/))) { SKILLS[m[1]] ? L.vSkill(main, m[1]) : L.vDrill(main, m[1]); tab = 'mashq'; }
  else if ((m = h.match(/^insho-(\d)$/))) { vEssay(+m[1]); tab = 'mashq'; } else if ((m = h.match(/^lugat(?:-(.+))?$/))) { Dict.vDict(main, m[1]); tab = 'mashq'; }
  else if (h === 'sozlar') { vWords(); tab = 'mashq'; } else if (h === 'reja') { vPlan(); tab = h; } else if (h === 'xatolar') { vErrors(); tab = 'sozlama'; } else if (h === 'sozlama') { Me.vMe(main); tab = h; } else if (h === 'kalit') { vKey(); tab = 'sozlama'; } else if (h === 'kirish') return go('bugun');
  else if ((m = h.match(/^material(?:-(\w+))?(?:-(\d+))?$/))) { Lib.vLib(main, m[1], m[2]); tab = 'mashq'; } else if ((m = h.match(/^mavzu(?:-(\w+))?$/))) { Lib.vTopics(main, m[1]); tab = 'mashq'; } else if (h === 'video') { Lib.vVideos(main); tab = 'mashq'; } else { shown = t; vToday(t); }
  document.querySelectorAll('#nav a:not(.logo)').forEach(a => a.getAttribute('href') === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); { const nv = $('#nav'), at = ['bugun', 'mashq', 'artur', 'reja', 'sozlama'].indexOf(tab); nv.dataset.at = at; nv.style.setProperty('--at', at); } root.toggle('solo', !!$('.talk,.runbar')); mount(main); scrollTo(0, 0);
}
T.setup({ name, conf, title, score: L.score, after: t => run === t.n && t.k === 'day' ? `<button class="big" data-next-step="talk" data-n="${t.n}">Keyingi bosqich</button>` : `<a class="big" href="#${/^lab/.test(t.k) ? 'mashq' : 'kun-' + t.n}">Tayyor</a>` });
// 3D is heavy, so it is fetched only when someone opens the games.
let Play = null;
async function vPlay(id) {
  if (!Play) { const h = location.hash; main.innerHTML = `<div class="page"><h1>O'yinlar</h1><p class="lead" role="status">Poyezd yo'lga tayyorlanyapti…</p></div>`; try { const p = await import('./play.js'); p.setup({ title, score: L.score, lesson, line: (n, i) => sayLine(n, i) }); Play = p; } catch { if (location.hash === h) main.innerHTML = `<div class="page"><h1>O'yinlar</h1><p class="lead">Yuklanmadi. Internetni tekshirib, sahifani qayta oching.</p></div>`; return; } if (location.hash !== h) return; }
  id ? Play.vGame(main, id) : Play.vGames(main); scrollTo(0, 0);
}
const labName = id => DRILLS.find(d => d.id === id)?.t || GAMES.find(g => 'g-' + g.id === id)?.t || Lib.nameOf(id);
Lib.setup({ score: L.score, yt, writeBox: k => writeBox(k), writeUp: k => writeUp(k), claude: IN_CLAUDE });
Dict.setup({ claude: IN_CLAUDE });
Me.setup({ conf, keep, name, active, streak, prog, toast, go, redraw: () => route(), look, labName, taskName: k => TASKNAME[k] || k, road: L.road, count: fx.count, skillOf: id => DRILLS.find(d => d.id === id)?.s || GAMES.find(g => 'g-' + g.id === id)?.s || { r: 'reading', l: 'listening', w: 'writing' }[id[1]] || 'vocabulary' });
L.setup({ tasks, isDone, lesson, text, deck: G.deck, claude: IN_CLAUDE, line: (n, i) => sayLine(n, i), talk: o => T.vTalk(main, o) });
addEventListener('hashchange', route);
/* ---------- day or night, and the language of the interface ---------- */
const light = matchMedia('(prefers-color-scheme:light)');
function look() {
  const c = conf(); Snd.enable(c.sound !== false); const day = c.theme === 'day' || c.theme === 'auto' && light.matches, r = document.documentElement; day ? r.dataset.look = 'day' : delete r.dataset.look; $('meta[name=theme-color]').content = day ? '#2257e7' : '#2149b8';
  document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === c.lang)); return I.use(c.lang).catch(() => { });
}
light.addEventListener('change', look);
$('#top').addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.lang) { Snd.tick(); keep({ lang: b.dataset.lang }); await look(); if (/^(|bugun)$/.test(location.hash.slice(1))) route(); } else { const root = document.documentElement, q = b.getBoundingClientRect(), f = () => { keep({ theme: root.dataset.look ? 'night' : 'day' }); look(); }; Snd.tick(); if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return f(); root.style.setProperty('--ix', q.x + q.width / 2 + 'px'); root.style.setProperty('--iy', q.y + q.height / 2 + 'px'); root.dataset.nav = 'look'; const v = document.startViewTransition(f); v.finished.finally(() => { if (root.dataset.nav === 'look') delete root.dataset.nav; }); v.ready.catch(() => { }); } });
const sayText = async (n, m) => { const box = $('.player'), bs = box ? [...box.querySelectorAll('.wave i')] : [], p = x => bs.forEach((b, i) => b.classList.toggle('p', i / bs.length < x)), a = TEXTS[n - 1]?.m === m; box?.classList.add('playing'); try { if (n <= TEXTS.length) await V.play((a ? 't' : 'u') + n, 0, Infinity, 1, (x, y) => p(x / y || 0)); else { const b = text(n, m).b; for (let i = 0; i < b.length && box.isConnected; i++) { p(i / b.length); await V.speak(b[i]); } p(1); } } finally { box?.classList.remove('playing'); } };
const audio = p => p?.catch?.(e => { if (!/interrupt|stopped|busy|abort/i.test(e?.code + e?.name + e?.message)) toast("Ovoz ochilmadi. Yana bir marta bosing.", 1); });
main.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) { const a = e.target.closest('.stations a,.drills a'), h = a && $('b', a); if (h) h.style.viewTransitionName = 'title'; return; } const d = b.dataset, n = +d.n;
  if (d.done) { const on = !isDone(n, d.done); mark(n, d.done, on); if (on) await fx.stamp({ title: tasks(n).find(x => x.k === d.done)?.t || 'Bajarildi', sub: `${n}-kun, ${HM(new Date())}` }); on ? go('kun-' + n) : route(); }
  else if (d.nextStep) { b.disabled = true; $('.drawer')?.remove(); advance(n, d.nextStep); }
  else if ('go' in d) T.press(); else if ('hangup' in d) T.finish(); else if ('log' in d) T.log(); else if ('close' in d) b.closest('.drawer').remove(); else if ('type' in d) { $('#say').hidden = !$('#say').hidden; if (!$('#say').hidden) $('#msg').focus(); }
  else if (d.hearw) audio(Dict.hear(d.hearw)); else if (d.own) Dict.addWord(b);
  else if (d.make) makeLesson(+d.make, b);
  else if (d.line) audio(sayLine(n, +d.line, slow));
  else if (d.all) { b.disabled = true; try { for (let i = 0; i < lesson(+d.all).s.length && b.isConnected; i++) { await sayLine(+d.all, i, slow); await new Promise(r => setTimeout(r, 350)); } } catch { toast("Ovoz ochilmadi. Yana bosing.", 1); } b.disabled = false; }
  else if (d.show) { const a = (S.ans[d.show] ??= {}); a.show = !a.show; save('ans'); $('.sents').classList.toggle('hid', !a.show); b.textContent = a.show ? 'Matnni yashirish' : "Matnni ko'rsatish"; }
  else if ('slow' in d) { slow = !slow; b.textContent = slow ? 'Sekin' : 'Oddiy tezlik'; b.setAttribute('aria-pressed', slow); }
  else if (d.rec) { if (stopRec) { const u = await stopRec(); stopRec = null; document.querySelectorAll('.rec.on').forEach(x => x.classList.remove('on')); new Audio(u).play().catch(() => { }); return; } V.hush(); try { stopRec = await V.record(); b.classList.add('on'); toast("Yozyapman. Tugatib eshitish uchun yana bosing."); } catch { toast("Mikrofon bu yerda ochilmadi. Telefon diktofonidan foydalaning.", 1); } }
  else if (d.text) { if ($('.playing')) { V.hush(); $('.playing')?.classList.remove('playing'); } else audio(sayText(+d.text, d.m)); }
  else if (d.check) checkWriting(d.check, b);
  else if (d.play) { b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${d.play}?autoplay=1&cc_load_policy=1&cc_lang_pref=en&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><a class="hint" href="https://www.youtube.com/watch?v=${d.play}" target="_blank" rel="noopener">YouTube'da ochish</a>`; }
  else if (d.timer) { clearInterval(tmr); const end = Date.now() + d.timer * 1000; b.textContent = 'Qaytadan'; const f = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); if ($('#tm')) { $('#tm').textContent = s ? mmss(s) : 'Tugadi'; $('.dial').style.setProperty('--p', 1 - s / d.timer); } if (!s) clearInterval(tmr); }; f(); tmr = setInterval(f, 500); }
  else if ('speak' in d) T.again(b); else if ('review' in d) { T.hang(); T.review(); } else if ('newtalk' in d) { T.fresh(); route(); }
  else if (d.game) game(d.game); else if (d.word) G.say(G.find(d.word));
  else if (d.forget) { S.err = S.err.filter(x => String(x.id) !== d.forget); save('err'); b.closest('.fix').remove(); }
  else if ('key' in d) { const v = $('#gk').value.trim(); if (!/^•/.test(v)) AI.key.set(v); toast(v ? 'Kalit saqlandi' : "Kalit o'chirildi"); if (v) go('artur'); }
  else if ('cal' in d) { const f = R.calendar(conf().rem); if (IN_CLAUDE) { const x = await window.claude.use('downloads'); try { if (!x) throw 0; await x.save({ filename: 'speakwell.ics', data: f }); } catch { toast("Fayl saqlanmadi. Safari yoki Chrome'da oching.", 1); } } else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f], { type: 'text/calendar' })); a.download = 'speakwell.ics'; a.click(); } }
  else if ('push' in d) { if (!auth.user()) return go('kirish'); b.disabled = true; try { await R.pushOn(conf().rem); keep({ push: true }); toast('Eslatmalar yoqildi'); } catch (x) { toast(x.message, 1); } b.disabled = false; }
  else if ('pushoff' in d) { try { await R.pushOff(); keep({ push: false }); route(); } catch (x) { toast(x.message, 1); } }
  else if ('out' in d) { await R.pushOff?.().catch(() => { }); if (auth.user()) { await auth.signOut(); connect(null); wipe(); } Me.out(); go('bugun'); scrollTo(0, 0); }
  else if ('dump' in d) navigator.clipboard.writeText(dump()).then(() => toast('Nusxa olindi'), () => { $('#imp').value = dump(); $('#imp').select(); });
  else if ('load' in d) { try { restore($('#imp').value); toast('Natijalar yuklandi'); look(); route(); } catch { toast("Kod to'liq emas. Qaytadan nusxa oling.", 1); } }
  else if (d.door !== undefined) Me.door(d.door, main);
});
main.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.id === 'ex') checkEx(+f.dataset.n, 1); else if (f.id === 'qs') checkQ(+f.dataset.n, f.dataset.m, 1); else if (f.id === 'say') { const v = $('#msg').value; $('#msg').value = ''; grow($('#msg')); T.answer(v); } else if (f.id === 'look') { const v = $('#lq').value.trim(); if (v) go('lugat-' + encodeURIComponent(v.toLowerCase())); } else if (f.id === 'auth') Me.submit($('.big', f), main); });
main.addEventListener('keydown', e => { if (e.target.id === 'msg' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#say').requestSubmit(); } });
main.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.x) { const n = $('#ex').dataset.n; S.ans[n].x[d.x] = t.value; save('ans'); } else if (d.q) { const { n, m } = $('#qs').dataset; S.ans[n]['q' + slot(+n, m)][d.q] = t.value; save('ans'); }
  else if (d.wr) { S.wr[d.wr].text = t.value; save('wr'); count(); } else if (t.id === 'msg') grow(t); else if (t.id === 'find') $('#dict').innerHTML = dict(G.deck(), t.value.trim());
  else if (Me.input(t)) return;
  else if (t.id === 'mute') { keep({ quiet: !t.checked }); if (!t.checked) V.hush(); } else if (t.id === 'web') T.web(t.checked);
});
onSync(Me.synced);
const grow = e => { e.style.height = 'auto'; e.style.height = Math.min(160, e.scrollHeight) + 'px'; };
// The page follows the real clock: minutes tick, and at midnight the next day opens by itself.
let day = new Date().toDateString();
const tick = () => { const d = new Date().toDateString(); if (d !== day) { day = d; if (/^(|bugun)$/.test(location.hash.slice(1))) return route(); } const e = $('#eta'); if (e) e.textContent = span(steps(shown).filter(x => !isDone(shown, x.k)).reduce((a, x) => a + x.m, 0)); times(); };
setInterval(tick, 20000);
// While the site is open it rings by itself at the chosen times, with the chosen tune.
let rung = ''; setInterval(() => { const t = HM(new Date()); if (t === rung || !Me.inside() || $('.g3,.talk.live') || document.hidden || !R.times(conf().rem).includes(t)) return; rung = t; Snd.tune(conf().tune); toast(R.TEXTS[new Date().getHours() % R.TEXTS.length]); }, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) V.hush(); else tick(); });

(async () => {
  if (!IN_CLAUDE && auth.enabled) { const k = await auth.fromLink(); if (k === 'recovery') { Me.door('new', main); location.hash = 'kirish'; } }
  let open; if (IN_CLAUDE) Me.wait(new Promise(r => open = r)); await look(); steps5(); route();
  const quiet = () => /^(|bugun|reja|mashq|sozlama|kun-\d+)$/.test(location.hash.slice(1));
  if (IN_CLAUDE) { AI.ready.then(() => { const s = $('#st'); if (s && !AI.canAsk()) s.textContent = 'Artur bu oynada ishlamayapti. Sahifani claude.ai saytida oching.'; }); const r = await auth.claudeRemote().catch(() => null); if (r) await connect(r); open(); if (r) { look(); if (quiet() && !$('#auth')) route(); } }
  else { if (auth.user()) { await connect(auth.remote()); look(); if (quiet()) route(); } if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js'); }
  V.preload('d' + today()); (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => Dict.warm().catch(() => { }));
})();
