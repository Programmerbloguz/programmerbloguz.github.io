// The library: texts, recordings and writing tasks to pick from freely, the topic word lists and all videos.
import { READ, LISTEN, WRITE } from '../data/library.js';
import { BANK } from '../data/bank.js';
import { GROUPS } from '../data/videos.js';
import { $, esc, right, mmss } from './util.js';
import { S, save } from './store.js';
import { icon } from './art.js';
import * as V from './voice.js';
import * as G from './games.js';
let app = null, run = 0; export const setup = o => app = o; export const leave = () => run++;
const KIND = { para: 'Abzas', letter: 'Xat', essay: 'Insho', data: 'Grafik' }, MIN = { para: 70, letter: 120, essay: 180, data: 150 };
const SET = { read: [READ, "O'qish", "Lug'atsiz o'qing, keyin savollarga javob bering."], listen: [LISTEN, 'Tinglash', "Matnsiz tinglang. Matn javoblarni tekshirgandan keyin ochiladi."], write: [WRITE, 'Yozish', 'Yozib bo\'lgach, Artur baholaydi va xatolarni tushuntiradi.'] };
const id = (k, i) => 'm' + k[0] + i;
export const nameOf = x => { const m = x.match(/^m([rlw])(\d+)$/); return m ? { r: READ, l: LISTEN, w: WRITE }[m[1]][m[2]]?.t : ''; };
export const taskOf = i => { const x = WRITE[i]; return x.d + (x.g ? ` DATA (${x.g.u}): ${x.g.h.join(', ')}. ${x.g.r.map(([n, v]) => `${n}: ${v.join(', ')}`).join('; ')}` : ''); };
const mark = k => { const v = S.lab[k]?.best; return v === undefined ? icon('next') : `<span class="ring" style="--v:${v}">${Math.round(v * 100)}</span>`; };
const pick = {};
export function vLib(main, k = 'read', i) {
  if (!SET[k]) k = 'read'; if (i !== undefined && SET[k][0][i]) return k === 'write' ? write(main, +i) : task(main, k, +i);
  const [list, t, d] = SET[k], done = list.filter((_, n) => S.lab[id(k, n)]).length, tags = k === 'write' ? Object.entries(KIND) : ['B1', 'B2'].map(x => [x, x]), tag = x => x.k || x.l;
  main.innerHTML = `<div class="page"><a class="back" href="#mashq">${icon('back')}Mashqlar</a><h1>${t}</h1><p class="lead">${d}</p><div class="chips" role="group">${[['', 'Hammasi'], ...tags].map(([v, n]) => `<button data-f="${v}">${n}</button>`).join('')}</div><p class="hint">${done} / ${list.length} bajarildi</p><ul class="drills" id="ml"></ul></div>`;
  const draw = () => { const f = pick[k] || ''; main.querySelectorAll('.chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); $('#ml').innerHTML = list.map((x, n) => [x, n]).filter(([x]) => !f || tag(x) === f).map(([x, n]) => `<li><a href="#material-${k}-${n}"><span><b lang="en">${esc(x.t)}</b><small>${x.k ? `<span>${KIND[x.k]}</span>` : `${x.l}, <span lang="en">${esc(x.c)}</span>${x.s ? `, ${mmss(x.s)}` : ''}`}</small></span>${mark(id(k, n))}</a></li>`).join(''); };
  main.querySelector('.chips').onclick = e => { const b = e.target.closest('button'); if (b) { pick[k] = b.dataset.f; draw(); } }; draw();
}
const foot = (k, i) => { const l = SET[k][0], n = l.findIndex((_, j) => j > i && !S.lab[id(k, j)]); return `<div class="finish">${n > 0 ? `<a class="big" href="#material-${k}-${n}"><span>Keyingi material</span>${icon('next')}</a>` : ''}<a class="line" href="#material-${k}">Ro'yxat</a></div>`; };
function task(main, k, i) {
  const x = SET[k][0][i], L = k === 'listen', me = ++run, bars = Array.from({ length: 34 }, (_, n) => `<i style="--h:${(.25 + .75 * Math.abs(Math.sin((n + i) * 1.7) * Math.cos(n * .53))).toFixed(2)}"></i>`).join('');
  const line = p => { const m = L && p.match(/^([FM]): (.*)/); return m ? `<p><span class="who1">${m[1] === 'F' ? 'Woman' : 'Man'}</span>${esc(m[2])}</p>` : `<p>${esc(p)}</p>`; };
  main.innerHTML = `<div class="page"><a class="back" href="#material-${k}">${icon('back')}${SET[k][1]}</a><div class="thead"><h1 lang="en">${esc(x.t)}</h1><p class="hint">${x.l}, <span lang="en">${esc(x.c)}</span></p></div>${L ? `<div class="player"><button class="big" id="pl" aria-label="Tinglash">${icon('play')}</button><div class="wave" aria-hidden="true">${bars}</div><button class="line" id="sp" aria-label="Tezlik">1×</button></div>` : ''}<article class="read card" lang="en" ${L ? 'hidden' : ''}>${x.b.map(line).join('')}</article>
<h2>Savollar</h2><form id="mq">${x.q.map((q, n) => `<fieldset><legend lang="en">${n + 1}. ${esc(q[1])}</legend>${q[0] === 'gap' ? `<input id="q${n}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${n + 1}-savol javobi">` : `<div class="opts" lang="en">${q[2].map((o, j) => `<label><input type="radio" name="q${n}" value="${j}">${esc(o)}</label>`).join('')}</div>`}<output id="r${n}"></output></fieldset>`).join('')}<div class="row"><button class="big">Tekshirish</button><strong id="sc" role="status"></strong></div></form><div id="mf"></div></div>`;
  if (L) {
    let rate = 1, on = false; const box = $('.player'), bs = [...box.querySelectorAll('.wave i')];
    $('#pl').onclick = async () => { if (on) { on = false; V.hush(); box.classList.remove('playing'); return; } on = true; box.classList.add('playing'); try { await V.play('l-' + i, 0, Infinity, rate, (a, b) => bs.forEach((e, n) => e.classList.toggle('p', n / bs.length < (a / b || 0)))); } catch { } if (me === run) { on = false; box.classList.remove('playing'); } };
    $('#sp').onclick = e => { rate = rate === 1 ? .85 : 1; e.currentTarget.textContent = rate === 1 ? '1×' : '0.85×'; if (on) { V.hush(); on = false; setTimeout(() => $('#pl')?.click(), 60); } }; V.preload('l-' + i);
  }
  $('#mq').onsubmit = e => {
    e.preventDefault(); e.stopPropagation(); let ok = 0; x.q.forEach((q, n) => { const v = q[0] === 'gap' ? $('#q' + n).value : main.querySelector(`[name=q${n}]:checked`)?.value, r = q[0] === 'gap' ? right(q[3], v) : String(v) === String(q[3]), o = $('#r' + n); if (r) ok++; o.className = r ? 'ok' : 'no'; o.innerHTML = r ? "To'g'ri" : `<span>Javob:</span> <span lang="en">${esc(q[0] === 'gap' ? q[3].split('|')[0] : q[2][q[3]])}</span>`; });
    $('#sc').textContent = `${ok} / ${x.q.length}`; app.score(id(k, i), ok / x.q.length); $('.read').hidden = false; $('#mf').innerHTML = foot(k, i);
  };
}
/* ---- writing tasks, some with a small chart ---- */
const chart = g => { const m = Math.max(...g.r.flatMap(r => r[1])); return `<div class="card chart"><div class="keys">${g.h.map((h, j) => `<span style="--c:var(--c${j + 1})">${esc(h)}</span>`).join('')}<span class="unit">${esc(g.u)}</span></div>${g.r.map(([n, v]) => `<div class="brow"><span lang="en">${esc(n)}</span><div>${v.map((y, j) => `<i style="--w:${y / m};--c:var(--c${j + 1})">${y}</i>`).join('')}</div></div>`).join('')}</div>`; };
function write(main, i) {
  const x = WRITE[i]; main.innerHTML = `<div class="page"><a class="back" href="#material-write">${icon('back')}Yozish</a><div class="thead"><h1 lang="en">${esc(x.t)}</h1><p class="hint"><span>${KIND[x.k]}</span>, <span>kamida ${MIN[x.k]} so'z</span></p></div><p class="lead" lang="en" style="color:var(--ink)">${esc(x.d)}</p>${x.g ? chart(x.g) : ''}<h3>Foydali iboralar</h3><p lang="en">${x.p.map(esc).join(', ')}</p>${app.writeBox('m' + i)}${foot('write', i)}</div>`; app.writeUp('m' + i);
}
/* ---- words by topic ---- */
export function vTopics(main, t) {
  const b = BANK.find(x => x.id === t), met = l => l.filter(x => S.srs[x.w[0]]).length;
  if (!b) { main.innerHTML = `<div class="page"><a class="back" href="#mashq">${icon('back')}Mashqlar</a><h1>Mavzuli so'zlar</h1><p class="lead">Har mavzuda 24 so'z: talaffuzi, ma'nosi va misoli bilan. O'yinlar ham shu so'zlardan oladi.</p><ul class="topics">${BANK.map(x => `<li><a href="#mavzu-${x.id}"><span>${esc(x.uz)}</span><small>${met(G.topic(x.id))}/${x.w.length}</small></a></li>`).join('')}</ul></div>`; return; }
  const l = G.topic(t), left = l.filter(x => !S.srs[x.w[0]]); V.preload(l[0].d);
  main.innerHTML = `<div class="page"><a class="back" href="#mavzu">${icon('back')}Mavzular</a><h1>${esc(b.uz)}</h1><p class="hint">${met(l)} / ${l.length} so'z tanish</p><div id="g"></div><div id="tw"><div class="row"><button class="big" data-go1>${left.length ? `${Math.min(8, left.length)} ta yangi so'z` : 'Hammasini takrorlash'}</button><button class="line" data-go2>Juftlik poygasi</button></div><ul class="sug">${l.map((x, i) => `<li><a role="button" tabindex="0" data-w="${i}"><b lang="en">${esc(x.w[0])}</b><span translate="no">${esc(x.w[2])}</span></a></li>`).join('')}</ul></div></div>`;
  const end = () => vTopics(main, t), play = f => { $('#tw').hidden = true; f($('#g')); }; $('[data-go1]').onclick = () => play(el => G.run(el, G.round(left.length ? left.slice(0, 8) : G.mix(0).concat(l.slice().sort(() => Math.random() - .5).slice(0, 8)), !!left.length), b.uz, end)); $('[data-go2]').onclick = () => play(el => G.pairs(el, l, end));
  $('.sug').onclick = e => { const a = e.target.closest('[data-w]'); if (a) G.say(l[a.dataset.w]); }; $('.sug').onkeydown = e => { if (e.key === 'Enter') e.target.click(); };
}
export function vVideos(main) {
  main.innerHTML = `<div class="page wide"><a class="back" href="#mashq">${icon('back')}Mashqlar</a><h1>Videolar</h1><p class="lead">Haqiqiy inglizcha nutq: BBC Learning English va TED-Ed. Video YouTube'da ochiladi.</p><nav class="chips" aria-label="Mavzular">${GROUPS.map(g => `<a href="#" data-to="v-${g.id}">${esc(g.t)}</a>`).join('')}</nav>${GROUPS.map(g => `<section id="v-${g.id}"><h2>${esc(g.t)}</h2><ul class="vids">${g.v.map(v => `<li>${app.yt(v)}</li>`).join('')}</ul></section>`).join('')}</div>`;
  main.querySelector('.chips').onclick = e => { const a = e.target.closest('[data-to]'); if (a) { e.preventDefault(); $('#' + a.dataset.to).scrollIntoView({ behavior: 'smooth' }); } };
}
