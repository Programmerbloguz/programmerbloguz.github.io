// The dictionary answers from its own word list first, in a few milliseconds and without the network.
// Artur is asked only for what the list does not know, and his answer appears line by line as he writes it.
import { $, esc, today, ipa } from './util.js';
import { S, save } from './store.js';
import { icon } from './art.js';
import * as V from './voice.js';
import * as AI from './ai.js';
import * as G from './games.js';
let app = {}; export const setup = o => app = o;
const LAT = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: "g'", д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', ў: "o'", п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ҳ: 'h', ц: 's', ч: 'ch', ш: 'sh', ъ: "'", ь: '', э: 'e', ю: 'yu', я: 'ya', ы: 'i' };
export const key = q => q.trim().toLowerCase().replace(/[\u2018\u2019\u02bb\u02bc`´]/g, "'").replace(/[а-яёғқўҳ]/g, c => LAT[c] ?? c).replace(/\s+/g, ' ');
/* ---- the word list ---- */
let list = null, EN = [], UZ = [], back = new Map(), loading = null;
export const warm = () => loading ??= fetch('data/dict.json').then(r => { if (!r.ok) throw Error('dict'); return r.json(); }).then(build).catch(e => { loading = null; throw e; });
function build(j) {
  for (const x of G.all()) { const w = x.w[0].toLowerCase(), o = j[w] ??= ['', '', '', '']; o[0] ||= x.w[2]; o[2] ||= x.w[3]; if (x.b) o[3] ||= x.w[1]; }
  for (const w in j) j[w][0] && key(j[w][0]).replace(/\([^)]*\)/g, '').split(/[,;/]/).forEach((t, i) => { t = t.trim(); if (!t) return; const a = back.get(t); a ? a.push([w, i]) : back.set(t, [[w, i]]); });
  for (const a of back.values()) a.sort((x, y) => x[1] - y[1]); EN = Object.keys(j).sort(); UZ = [...back.keys()].sort(); return list = j;
}
const at = (a, q) => { let l = 0, h = a.length; while (l < h) { const m = l + h >> 1; a[m] < q ? l = m + 1 : h = m; } return l; };
const start = (a, q, n) => { const o = []; for (let i = at(a, q); i < a.length && o.length < n && a[i].startsWith(q); i++) o.push(a[i]); return o; };
const POS = { noun: 'ot', verb: "fe'l", adj: 'sifat', adv: 'ravish' };
const make = w => ({ word: w, uz: list[w][0], def: list[w][1].replace(/(^|\/ )(noun|verb|adj|adv) /g, '$1'), ex: list[w][2] ? [[list[w][2], '']] : [], ipa: ipa(list[w][3]), pos: POS[list[w][1].split(' ')[0]] || '', local: true });
const roots = w => { const o = []; for (const [e, ...r] of [['ies', 'y'], ['es', ''], ['s', ''], ['ied', 'y'], ['ed', '', 'e'], ['ing', '', 'e'], ['er', '', 'e'], ['est', '', 'e'], ['ly', '']]) if (w.endsWith(e) && w.length > e.length + 2) for (const x of r) { const b = w.slice(0, -e.length) + x; o.push(b, b.replace(/(.)\1$/, '$1')); } return o; };
export function local(q) {
  if (!list) return []; const o = []; if (list[q]) o.push(q); for (const [w] of (back.get(q) || []).slice(0, 5)) if (!o.includes(w)) o.push(w);
  if (!o.length) { const r = roots(q).find(w => list[w]); if (r) o.push(r); } return o.map(make);
}
const suggest = q => list && q ? [...start(EN, q, 7).map(w => [w, list[w][0] || make(w).def]), ...start(UZ, q, 7).map(u => [u, back.get(u).slice(0, 3).map(x => x[0]).join(', ')])].slice(0, 10) : [];
/* ---- the page ---- */
const D = () => S.lab.dict ??= {}, own = w => (S.lab.mine || []).some(x => x[0].toLowerCase() === w.toLowerCase()) || !!S.srs[w];
export const hear = w => { const x = G.find(w); return x ? G.say(x) : V.speak(w); };
const entry = (e, i, q) => `<article class="ent"><div class="row between" style="margin:0"><h2 lang="en">${esc(e.word)}</h2><button class="round" data-hearw="${esc(e.word)}" aria-label="Eshitish">${icon('play')}</button></div><p class="hint"><span lang="en">${esc(e.ipa && !/^[/[]/.test(e.ipa) ? `/${e.ipa}/` : e.ipa)}</span> <span>${esc(e.pos)}</span> ${esc(e.level || '')}</p>${e.uz ? `<p class="uz" translate="no">${esc(e.uz)}</p>` : ''}${e.def ? `<p lang="en">${esc(e.def)}</p>` : ''}${e.where ? `<h3>Qayerda ishlatiladi</h3><p translate="no">${esc(e.where)}</p>` : ''}${e.with?.length ? `<h3>Birga keladigan so'zlar</h3><p lang="en">${e.with.map(esc).join(', ')}</p>` : ''}${e.ex?.length ? `<h3>Misollar</h3>${e.ex.map(x => `<p><b lang="en">${esc(x[0])}</b>${x[1] ? `<br><span class="hint" translate="no">${esc(x[1])}</span>` : ''}</p>`).join('')}` : ''}${e.uz ? `<div class="row"><button class="line" data-own="${i}" data-q="${esc(q)}" ${own(e.word) ? 'disabled' : ''}>${own(e.word) ? "So'zlarimda bor" : "So'zlarimga qo'shish"}</button></div>` : ''}</article>`;
let shown = [];
export function vDict(main, q = '') {
  main.innerHTML = `<div class="page"><a class="back" href="#mashq-vocabulary">${icon('back')}Vocabulary</a><h1>Lug'at</h1><form id="look" class="look">${icon('find')}<input id="lq" type="search" value="${esc(q)}" placeholder="olma, apple, take off…" aria-label="So'z qidirish" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></form><ul class="sug" id="sug"></ul><div id="ans" aria-live="polite"></div></div>`;
  const box = $('#ans'), inp = $('#lq'), sug = $('#sug'), type = () => { const k = key(inp.value); if (k === key(q)) { sug.innerHTML = ''; box.hidden = false; return; } box.hidden = !!k; sug.innerHTML = suggest(k).map(([a, b]) => `<li><a href="#lugat-${encodeURIComponent(a)}" translate="no"><b>${esc(a)}</b><span>${esc(b)}</span></a></li>`).join(''); };
  inp.oninput = () => list ? type() : warm().then(type, () => { });
  if (q) return find(q); if (matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true });
  const h = Object.keys(D()).reverse().slice(0, 24); box.innerHTML = h.length ? `<h2>Oxirgi qidirilganlar</h2><div class="row">${h.map(x => `<a class="line" translate="no" href="#lugat-${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</div>` : `<p class="lead">O'zbekcha yozsangiz inglizchasi, inglizcha yozsangiz o'zbekchasi chiqadi: izoh, talaffuz va misollar bilan.</p>`; warm().catch(() => { });
}
const put = (l, k, tail = '') => { const box = $('#ans'); shown = l; if (box) box.innerHTML = l.map((e, i) => entry(e, i, k)).join('') + tail; };
const remember = (k, l) => { D()[k] = l; const ks = Object.keys(D()); if (ks.length > 250) delete D()[ks[0]]; save('lab'); };
async function find(raw) {
  const k = key(raw), here = () => !!$('#ans') && decodeURIComponent(location.hash.slice(1)) === 'lugat-' + raw; if (D()[k]) { put(D()[k], k, D()[k][0]?.local ? more : ''); return bind(k); }
  if (!list) await warm().catch(() => { }); if (!here()) return; const l = local(k);
  if (l.length && l[0].uz) { put(l, k, more); remember(k, l); return bind(k); }
  put(l, k, `<p id="ds" role="status">Artur yozyapti…</p>`); ask(k, l, here);
}
const more = `<div class="row"><button class="line" id="deep">Batafsil: ishlatilishi va yana misollar</button></div>`;
const bind = k => { const b = $('#deep'); if (b) b.onclick = () => { b.disabled = true; b.textContent = 'Artur yozyapti…'; ask(k, shown, () => b.isConnected || $('#ds')); }; };
/* ---- Artur's own entry, read while it is being written ---- */
const parse = t => { const o = []; for (const x of t.split('\n')) { const m = x.match(/^\s*([WUDCKES]):\s*(.+)$/); if (!m) continue; const v = m[2].trim(); if (m[1] === 'W') { const [word, pos = '', ipa = '', level = '', syl = ''] = v.split('|').map(y => y.trim()); if (word) o.push({ word, pos, ipa, level, syl, uz: '', def: '', where: '', with: [], ex: [] }); continue; } const e = o.at(-1); if (!e) continue; if (m[1] === 'U') e.uz = v; else if (m[1] === 'D') e.def = v; else if (m[1] === 'C') e.where = v; else if (m[1] === 'K') e.with = v.split(',').map(y => y.trim()).filter(Boolean); else if (m[1] === 'E') { const [a, b = ''] = v.split('=>'); e.ex.push([a.trim(), b.trim()]); } } return o; };
async function ask(k, had, here) {
  try {
    const t = await AI.chat(AI.wordPrompt(k), [{ role: 'user', content: k }], { quick: true, onText: x => { const cut = x.lastIndexOf('\n'), l = parse(cut < 0 ? '' : x.slice(0, cut)); if (l[0]?.uz && here()) put(l, k, `<p class="hint" id="ds">Artur yozyapti…</p>`); } }), l = parse(t).filter(e => e.uz);
    if (l.length) remember(k, l); if (here()) put(l.length ? l : had, k, l.length || had.length ? '' : "<p>Bunday so'z topilmadi. Yozilishini tekshiring.</p>");
  } catch (e) { if (here()) put(had, k, `<p>${esc(had.length && e?.code === 'none' ? "O'zbekcha tarjima uchun Profilda bepul kalitni kiriting." : AI.explain(e))}</p>`); }
}
export function addWord(b) { const e = shown[+b.dataset.own]; if (!e) return; if (!G.find(e.word)) { (S.lab.mine ??= []).push([e.word, e.syl || e.word, e.uz, e.ex?.[0]?.[0] || e.word, e.hook || e.def || '']); save('lab'); } S.srs[G.find(e.word)?.w[0] || e.word] ??= { b: 0, due: today(), t: Date.now() }; save('srs'); b.disabled = true; b.textContent = "So'zlarimda bor"; }
