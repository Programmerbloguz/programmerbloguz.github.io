// Vocabulary: spaced repetition plus four small games. Every finished round uncovers the answer to a tiny mystery.
import { WORDS } from '../data/words.js';
import { BANK } from '../data/bank.js';
import { S, save } from './store.js';
import { $, esc, shuffle, today, ipa } from './util.js';
import { speak, play } from './voice.js';
import { TIMES } from '../data/times.js';
import { icon } from './art.js';
const GAP = [0, 1, 3, 7, 16, 35, 60];
export const CASES = [
  ["A man is found in a locked room beside a puddle of water. The window is closed and there is no glass or bottle. How did the water get there?", "It came from a block of ice. He had stood on it to reach the high shelf.", "Suv muzdan qolgan: u baland tokchaga yetish uchun muz ustida turgan."],
  ["Three people saw the thief. One said he was tall, one said he was short, one said he had no hat. The detective knew at once who was lying. Two people had seen him sitting in a car. Who lied?", "The one who said he was tall. Nobody can judge the height of a man in a car.", "\"Baland bo'yli\" degan guvoh: mashinada o'tirgan odamning bo'yi bilinmaydi."],
  ["A rich lady says a burglar took her ring at night while she was reading. The power had been off since six o'clock. Why does the detective smile?", "She couldn't have been reading in the dark.", "Chiroq yo'q edi, qorong'ida kitob o'qib bo'lmaydi."],
  ["A company loses money every Friday. Only the accountant, the cook and the driver have keys. The driver works from Monday to Thursday. The cook has no computer. Who is it?", "The accountant. The money disappears online, and only the accountant uses the system.", "Hisobchi: pul kompyuter orqali yo'qoladi."],
  ["A postcard says: \"Lovely weather, 31 June, wish you were here.\" The detective knows the alibi is false. Why?", "June has only thirty days.", "Iyun 30 kun, 31-iyun degan sana yo'q."],
  ["A man says he walked home through the snow at midnight. His shoes are dry and there is one line of footprints, going out. What happened?", "He never came home that way. He only went out.", "U qorda uyga qaytmagan, faqat chiqib ketgan iz bor."],
  ["Two twins look the same. One always tells the truth, the other always lies. You may ask one question to find the way out. What do you ask?", "\"Which way would your brother show me?\" Then take the other way.", "\"Akang qaysi yo'lni ko'rsatardi?\" deb so'rab, teskarisiga yurasiz."]
];
// The topic bank: 864 more words with British audio. Item shape is the same as a lesson word; `b` holds the audio times.
export const bank = BANK.flatMap(t => t.w.map((w, i) => ({ w: [w[0], w[1], w[2], w[3], ''], d: 'b-' + t.id, i, b: w[4] })));
const byWord = new Map();
export const all = () => { if (!byWord.size) for (const x of [...bank, ...WORDS.flatMap((a, d) => a.map((w, i) => ({ w, d: d + 1, i })))]) byWord.set(x.w[0].toLowerCase(), x); return [...byWord.values()]; };
export const find = w => { all(); const k = w.toLowerCase(), i = (S.lab.mine || []).findIndex(x => x[0].toLowerCase() === k); return byWord.get(k) || (i < 0 ? undefined : { w: S.lab.mine[i], d: 0, i }); };
export const topic = id => bank.filter(x => x.d === 'b-' + id);
// Words the learner has met: lesson words so far, own words, and bank words already practised.
export const deck = (upTo = today()) => { const o = []; for (let d = 1; d <= upTo; d++) (WORDS[d - 1] || S.gen[d]?.words || []).forEach((w, i) => o.push({ w, d, i })); (S.lab.mine || []).forEach((w, i) => o.push({ w, d: 0, i })); const have = new Set(o.map(x => x.w[0])); for (const x of bank) if (S.srs[x.w[0]] && !have.has(x.w[0])) o.push(x); return o; };
export const ofDay = d => (WORDS[d - 1] || S.gen[d]?.words || []).map((w, i) => ({ w, d, i }));
export const due = () => deck().filter(x => { const s = S.srs[x.w[0]]; return s && s.b < 6 && s.due <= today(); });
export const stats = () => { const a = Object.values(S.srs); return { met: a.length, strong: a.filter(x => x.b >= 4).length, due: due().length }; };
export function grade(x, ok) { const k = x.w[0], s = S.srs[k] || { b: 0 }; const b = ok ? Math.min(6, s.b + 1) : Math.max(1, s.b - 1); S.srs[k] = { b, due: today() + GAP[b], t: Date.now() }; save('srs'); }
// Words for a game: a few that are due, the rest from many topics, never the ones heard in the last rounds.
const recent = [];
export function mix(n) {
  const old = shuffle(due()).slice(0, Math.ceil(n / 3)), take = new Set(old.map(x => x.w[0])), o = [...old], topics = new Set();
  for (const strict of [true, false]) for (const x of shuffle([...bank, ...ofDay(today())])) { if (o.length >= n) break; if (take.has(x.w[0]) || strict && (topics.has(x.d) || recent.includes(x.w[0]) || S.srs[x.w[0]]?.b > 3)) continue; take.add(x.w[0]); topics.add(x.d); o.push(x); }
  recent.push(...o.map(x => x.w[0])); recent.splice(0, Math.max(0, recent.length - 120)); return shuffle(o);
}
// The word once, or its example sentence. Never both, so nothing is heard twice.
export function say(x, sentence = false) {
  if (x.b) return play(x.d, ...(sentence ? [x.b[2], x.b[3] + .05] : [x.b[0], x.b[1] + .05])).catch(() => { });
  const t = x.d && x.d <= WORDS.length && TIMES['w' + x.d]?.[x.i];
  return (t ? play('w' + x.d, sentence ? t[2] + .1 : t[0], sentence ? t[1] : t[2] + .05) : speak(sentence ? x.w[3] : x.w[0])).catch(() => { });
}
export const blankOut = x => { const [w, , , ex] = x.w, stem = w.length > 5 ? w.slice(0, -2) : w.length > 3 ? w.slice(0, 3) : w; return esc(ex).replace(new RegExp('\\b' + stem + '\\w*', 'i'), '_____'); };
const syl = (w, x) => x?.b ? `/${esc(ipa(w[1]))}/` : w[1].split('-').map(p => `<span class="${p === p.toUpperCase() ? 'up' : ''}">${esc(p.toLowerCase())}</span>`).join('');
const parts = s => s.toLowerCase().split(/[,;/]\s*/);
// Wrong answers come from the whole bank, and never share a meaning with the right one.
export const others = (x, n, f) => { const o = [], bad = new Set(parts(x.w[2])); for (const y of shuffle(all())) { if (o.length === n) break; const v = f(y); if (y.w[0] === x.w[0] || o.includes(v) || v === f(x) || parts(y.w[2]).some(p => bad.has(p)) || f(y).length > 34) continue; o.push(v); } return o; };
export function round(list, fresh) {
  const q = []; if (fresh) list.forEach(x => q.push({ k: 'card', x }));
  shuffle(list).forEach((x, i) => q.push({ k: !x.b && x.w[1].includes('-') && i % 2 ? 'syl' : 'hear', x }));
  shuffle(list).forEach(x => q.push({ k: 'gap', x })); return q;
}
export function run(el, q, title, finish) {
  let i = 0, good = 0; const total = q.filter(s => s.k !== 'card').length, cs = CASES[(today() + S.err.length) % CASES.length], missed = new Set();
  const next = () => { i++; draw(); };
  const answer = (s, ok, note) => {
    if (ok) good++; else { missed.add(s.x.w[0]); if ((s.again || 0) < 2) q.push({ ...s, again: (s.again || 0) + 1 }); }
    if (!s.again) grade(s.x, ok);
    const f = $('.after', el); f.className = 'after ' + (ok ? 'ok' : 'no'); f.innerHTML = `<p><b>${ok ? "To'g'ri!" : 'Javob: ' + esc(s.x.w[0])}</b> ${note || `<span translate="no">${esc(s.x.w[2])}</span>`}</p><button class="big" data-next>Davom etish</button>`;
    el.querySelectorAll('.pick button').forEach(b => b.disabled = true); $('[data-next]', el).onclick = next; $('[data-next]', el).focus(); say(s.x, true);
  };
  const draw = () => {
    const s = q[i]; if (!s) return done(); const x = s.x, w = x.w;
    const head = `<div class="ghead"><span>${esc(title)}</span><progress max="${q.length}" value="${i}"></progress><span>${i + 1}/${q.length}</span></div>`;
    if (s.k === 'card') {
      el.innerHTML = `${head}<div class="flip"><article class="wcard"><div class="fa"><h2 lang="en">${esc(w[0])}</h2><p class="syl" lang="en">${syl(w, x)}</p></div><div class="ba"><p class="uz" translate="no">${esc(w[2])}</p>${w[4] ? `<p class="hook">${esc(w[4])}</p>` : ''}<p class="exs" lang="en">${esc(w[3])}</p></div></article></div><div class="row"><button class="line" data-say>${icon('play')}Eshitish</button><button class="big" data-next>Ma'nosini ochish</button></div><p class="hint" id="wh">Avval ovoz chiqarib ayting, keyin ma'nosini taxmin qiling.</p>`;
      const f = $('.flip', el), nx = $('[data-next]', el); let open = false;
      const turn = () => { open = !open; f.classList.toggle('turned', open); if (open) { say(x, true); nx.textContent = 'Esladim, keyingisi'; $('#wh', el).textContent = "Ko'zingizni yumib, shu so'z bilan bitta gap o'ylang."; } };
      f.onclick = turn; $('[data-say]', el).onclick = () => say(x, open); nx.onclick = () => { if (!open) return turn(); S.srs[w[0]] ??= { b: 0, due: today(), t: Date.now() }; save('srs'); next(); }; say(x); return;
    }
    if (s.k === 'syl') {
      const parts = w[1].split('-'), got = []; el.innerHTML = `${head}<h2 translate="no">${esc(w[2])}</h2><p class="hint">Bo'g'imlarni tartib bilan bosing.</p><p class="slots" lang="en" aria-live="polite">&nbsp;</p><div class="pick wrap" lang="en">${shuffle(parts.map((p, n) => [p, n])).map(([p, n]) => `<button data-n="${n}">${esc(p.toLowerCase())}</button>`).join('')}</div><div class="after"></div>`;
      el.querySelectorAll('.pick button').forEach(b => b.onclick = () => { got.push(parts[b.dataset.n]); b.disabled = true; $('.slots', el).textContent = got.join('').toLowerCase(); if (got.length === parts.length) answer(s, got.join('').toLowerCase() === w[0].toLowerCase()); }); return;
    }
    const gap = s.k === 'gap', f = gap ? y => y.w[0] : y => y.w[2], opts = shuffle([f(x), ...others(x, 3, f)]);
    el.innerHTML = `${head}${gap ? `<h2 lang="en">${blankOut(x)}</h2><p class="hint">Qaysi so'z tushib qolgan? Asosiy shaklini tanlang.</p>` : `<button class="ear" data-say aria-label="So'zni eshitish">${icon('play')}</button><p class="hint">Eshitgan so'zingizning ma'nosini tanlang.</p>`}<div class="pick">${opts.map((o, n) => `<button data-n="${n}" ${gap ? 'lang="en"' : 'translate="no"'}>${esc(o)}</button>`).join('')}</div><div class="after"></div>`;
    if (!gap) { $('[data-say]', el).onclick = () => say(x); say(x); }
    el.querySelectorAll('.pick button').forEach(b => b.onclick = () => { const ok = opts[b.dataset.n] === f(x); b.classList.add(ok ? 'yes' : 'bad'); answer(s, ok); });
  };
  const done = () => {
    const ok = total - missed.size; el.innerHTML = `<article class="case"><h2>Ish ochildi</h2><p class="score">${Math.max(0, ok)} / ${total}</p><p lang="en"><b>${esc(cs[0])}</b></p><button class="big" data-open>Javobni ochish</button><div hidden><p lang="en">${esc(cs[1])}</p><p class="hint">${esc(cs[2])}</p></div>${missed.size ? `<p>Yana qaytadigan so'zlar: <b lang="en">${[...missed].map(esc).join(', ')}</b></p>` : ''}<div class="row"><button class="line" data-end>Tugatish</button></div></article>`;
    $('[data-open]', el).onclick = e => { e.target.hidden = true; $('[hidden]:not(button)', el).hidden = false; }; $('[data-end]', el).onclick = finish; finish.mark?.();
  };
  draw();
}
export function pairs(el, list, finish) {
  const six = shuffle(list).slice(0, 6), t0 = Date.now(); let sel = null, left = six.length, miss = 0;
  const col = (f, side) => shuffle(six).map(x => `<button data-w="${esc(x.w[0])}" data-side="${side}" ${side ? '' : 'lang="en"'}>${esc(f(x))}</button>`).join('');
  el.innerHTML = `<div class="ghead"><span>Juftlik poygasi</span><output id="clk">0:00</output></div><div class="pairs"><div>${col(x => x.w[0], 0)}</div><div translate="no">${col(x => x.w[2], 1)}</div></div><div class="after"></div>`;
  const tm = setInterval(() => { const c = $('#clk', el); if (!c) return clearInterval(tm); const s = (Date.now() - t0) / 1000 | 0; c.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; }, 500);
  el.querySelectorAll('.pairs button').forEach(b => b.onclick = () => {
    if (!sel || sel.dataset.side === b.dataset.side) { sel?.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
    const ok = sel.dataset.w === b.dataset.w; for (const z of [sel, b]) { z.classList.remove('sel'); if (ok) { z.disabled = true; z.classList.add('yes'); } else { z.classList.add('bad'); setTimeout(() => z.classList.remove('bad'), 450); } }
    if (ok) { say(six.find(y => y.w[0] === b.dataset.w)); left--; } else miss++; sel = null;
    if (!left) { clearInterval(tm); const s = (Date.now() - t0) / 1000 | 0, best = S.set.best; if (!miss && (!best || s < best)) { S.set.best = s; save('set'); } $('.after', el).innerHTML = `<p><b>${s} soniya, ${miss} xato.</b> ${S.set.best ? `Xatosiz rekord: ${S.set.best} soniya.` : ''}</p><div class="row"><button class="big" data-more>Yana bir marta</button><button class="line" data-end>Tugatish</button></div>`; $('[data-more]', el).onclick = () => pairs(el, list, finish); $('[data-end]', el).onclick = finish; }
  });
}
