// The entrance and the profile: who is learning, how it looks, and a dated record of everything done.
import { TOTAL } from '../data/plan.js';
import { IN_CLAUDE } from './config.js';
import * as Live from './live.js';
import { $, esc, dateOf, dateText, dayNumber, today, cap } from './util.js';
import { S, connect } from './store.js';
import { icon, hue } from './art.js';
import * as auth from './auth.js';
import * as R from './remind.js';
import * as AI from './ai.js';
import * as G from './games.js';
import * as P from './phone.js';
import * as Snd from './sound.js';
let app = null, mode = '', sync = ''; export const setup = o => app = o;
// Outside claude.ai an account lives in Supabase. Inside it, the account is kept in the reader's own private storage: name, phone and a salted hash of the password.
const LOCAL = !auth.enabled, FLAG = 'speakwell-in', flag = v => { try { v === undefined || (v ? localStorage.setItem(FLAG, '1') : localStorage.removeItem(FLAG)); return localStorage.getItem(FLAG); } catch { return flag.v = v ?? flag.v; } };
export const inside = () => mode !== 'new' && (LOCAL ? !!flag() && !!S.set.reg : !!auth.user());
export const out = () => { flag(false); mode = ''; };
let loaded = Promise.resolve(); export const wait = p => loaded = p;
export const synced = s => { sync = s === 'ok' ? '' : "Hozir sinxronlanmadi. Internet qaytganda saqlanadi."; const e = $('#sync'); if (e) e.textContent = sync; };
const hash = async (pw, salt) => { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(pw), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(salt), iterations: 120000 }, k, 256); return btoa(String.fromCharCode(...new Uint8Array(b))); };
const seal = async pw => { const s = crypto.randomUUID(); return { s, h: await hash(pw, s), t: Date.now() }; };
/* ---- photo: cut to a square and kept small, so it travels with the account ---- */
const face = c => `<label class="ava" aria-label="Profil rasmi">${c.photo ? `<img src="${esc(c.photo)}" alt="">` : `<span translate="no">${esc((app.name() || 'S')[0].toUpperCase())}</span>`}<input type="file" accept="image/*" id="ph"></label>`;
async function photo(file) {
  const u = URL.createObjectURL(file); try { const i = new Image(); i.src = u; await i.decode(); const s = Math.min(i.naturalWidth, i.naturalHeight), c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }); c.getContext('2d').drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2, s, s, 0, 0, 256, 256); return c.toDataURL('image/jpeg', .84); } finally { URL.revokeObjectURL(u); }
}
document.addEventListener('change', async e => { const t = e.target; if (t.id !== 'ph' || !t.files[0]) return; try { app.keep({ photo: await photo(t.files[0]) }); const a = t.closest('.ava'); a.querySelector('span,img')?.remove(); a.prepend(Object.assign(new Image(), { src: app.conf().photo, alt: '' })); } catch { app.toast("Rasm ochilmadi. JPG yoki PNG tanlang.", 1); } });
/* ---- the entrance: an account first, then the door opens only to it ---- */
export const door = (m, main) => { mode = m; vDoor(main); main.querySelector('.door input:not([type=file])')?.focus({ preventScroll: true }); };
const field = (id, t, a) => `<label class="f"><span>${t}</span><input id="${id}" ${a}></label>`;
const phone = v => { const [c, d] = P.split(v); return `<div class="f" id="tf"><span id="tl">Telefon raqam</span><div class="tel" translate="no"><select id="tc" aria-label="+998" autocomplete="tel-country-code">${P.CODES.map(x => `<option value="${x[0]}" ${x[0] === c ? 'selected' : ''}>+${x[0]} ${x[1]}</option>`).join('')}</select><input id="tn" type="tel" inputmode="numeric" autocomplete="tel-national" aria-labelledby="tl" aria-describedby="te" placeholder="90 123 45 67" value="${P.show(c, d)}"></div><small id="te" role="status"></small></div>`; };
const pass = (t, a) => `<label class="f"><span>${t}</span><span class="eye"><input id="ap" type="password" minlength="8" autocomplete="${a}" required><button type="button" id="see" aria-label="Parolni ko'rsatish">${icon('eye')}</button></span></label>`;
export function vDoor(main) {
  const c = app.conf(), keepPic = main.querySelector('.door .on'), form = (t, body, go, rest) => `<form id="auth" novalidate><h1>${t}</h1>${body}<p id="am" role="status"></p><button class="big">${go}</button><div class="stack">${rest}</div></form>`, line = (m, t) => `<button type="button" class="line" data-door="${m}">${t}</button>`;
  const mail = LOCAL ? phone(c.phone) : field('ae', 'Email', 'type="email" inputmode="email" autocapitalize="off" autocomplete="email" required'), known = LOCAL && S.set.reg;
  const body = mode === 'up' ? form("Ro'yxatdan o'tish", `<div class="me1">${face(c)}<div>${field('an', 'Ism', `value="${esc(c.name)}" autocomplete="given-name" required maxlength="60"`)}</div></div>${phone(c.phone)}${LOCAL ? '' : mail}${pass('Parol, kamida 8 belgi', 'new-password')}`, 'Hisob ochish', line('in', 'Hisobim bor'))
    : mode === 'in' ? form('Kirish', mail + pass('Parol', 'current-password'), 'Kirish', line('forgot', 'Parolni unutdim') + line('up', "Ro'yxatdan o'tish"))
    : mode === 'forgot' ? form('Parolni tiklash', mail + (LOCAL ? pass('Yangi parol, kamida 8 belgi', 'new-password') : ''), LOCAL ? 'Saqlash' : 'Havola yuborish', line('in', 'Orqaga'))
    : mode === 'new' ? form('Yangi parol', pass('Yangi parol, kamida 8 belgi', 'new-password'), 'Saqlash', '')
    : `<h1>Ingliz tilida ishonch bilan gapiring</h1><div class="stack">${known ? `<button class="big" data-door="in">Kirish</button>${line('up', "Ro'yxatdan o'tish")}` : `<button class="big" data-door="up">Ro'yxatdan o'tish</button>${line('in', 'Kirish')}`}</div>`;
  if (keepPic) return void ($('.door .in').innerHTML = body);
  main.innerHTML = `<div class="door"><div><div data-living="valley" data-foc=".7,.5" data-drift=".08" data-fade="1"></div></div><div class="in">${body}</div></div>`;
}
document.addEventListener('click', e => { if (!e.target.closest('#see')) return; const i = $('#ap'); i.type = i.type === 'password' ? 'text' : 'password'; });
// The number is typed without its country code; it is checked digit by digit for that country.
const number = () => { const c = $('#tc').value, d = P.digits($('#tn').value); return { c, d, ok: P.valid(c, d), text: P.full(c, d) }; };
const wrong = t => { $('#te').textContent = t; $('#tf').classList.toggle('err', !!t); return !!t; };
function typed(t) {
  const c = $('#tc').value; let d = P.digits(t.value); if (d.length > P.need(c) && d.startsWith(c)) d = d.slice(c.length); d = d.slice(0, P.need(c));
  const at = t.selectionStart === t.value.length, x = P.show(c, d); if (t.value !== x) { t.value = x; if (at) t.setSelectionRange(x.length, x.length); } t.dataset.sure = ''; if ($('#tf').classList.contains('err') && P.valid(c, d)) wrong('');
}
function badPhone() {
  const n = number(), t = $('#tn'), miss = P.need(n.c) - n.d.length; if (!n.d) return wrong('Telefon raqamingizni yozing.');
  if (miss > 0) return wrong(`Raqam to'liq emas, yana ${miss} ta raqam kerak.`); if (!n.ok) return wrong('Bunday raqam mavjud emas. Qayta tekshiring.');
  // "998…" typed after +998 is usually the code written twice, so it is asked once.
  if (n.c === '998' && n.d.startsWith('998') && t.dataset.sure !== '1') { t.dataset.sure = '1'; return wrong(`+998 oldindan yozilgan. Raqamingiz ${n.text} bo'lsa, tugmani yana bosing.`); }
  return wrong('');
}
export async function submit(b, main) {
  const m = $('#am'), v = i => $(i)?.value.trim() || '', say = (t, bad) => { m.className = bad ? 'no' : ''; m.style.color = bad ? 'var(--bad)' : ''; m.textContent = t; if (bad) Snd.miss(); }, pw = $('#ap')?.value || '';
  if (mode === 'up' && !v('#an')) { $('#an').focus(); return say('Ismingizni yozing.', 1); }
  if ($('#tn') && badPhone()) { $('#tn').focus(); return say('', 1); }
  if ($('#ae') && !/^\S+@\S+\.[a-z]{2,}$/i.test(v('#ae'))) { $('#ae').focus(); return say("Email manzili noto'g'ri.", 1); }
  if ($('#ap') && (mode === 'in' ? !pw : pw.length < 8)) { $('#ap').focus(); return say(mode === 'in' ? 'Parolni yozing.' : 'Parol kamida 8 belgi bo\'lsin.', 1); }
  b.disabled = true; say('Bir soniya…');
  try {
    if (LOCAL) {
      await loaded; const reg = S.set.reg, same = P.digits(S.set.phone) === P.digits(number().text);
      if (mode === 'up') { if (reg && !same) return say("Bu yerda hisob allaqachon ochilgan. Kirish bo'limini tanlang.", 1); if (reg && await hash(pw, reg.s) !== reg.h) return say("Bu raqam bilan hisob bor. Kirish bo'limini tanlang.", 1); app.keep({ name: v('#an'), phone: number().text, reg: reg || await seal(pw) }); }
      else if (!reg || !same) return say("Bu raqam bilan hisob topilmadi. Avval ro'yxatdan o'ting.", 1);
      else if (mode === 'forgot') app.keep({ reg: await seal(pw) });
      else if (await hash(pw, reg.s) !== reg.h) return say("Parol noto'g'ri.", 1);
      flag(true);
    } else {
      if (mode === 'up') { const o = { name: v('#an'), phone: number().text }; await auth.signUp({ ...o, email: v('#ae'), password: pw }); app.keep(o); }
      else if (mode === 'in') await auth.signIn(v('#ae'), pw);
      else if (mode === 'forgot') { await auth.forgot(v('#ae')); return say("Bu email bilan hisob bo'lsa, havola yuborildi."); }
      else { await auth.newPassword(pw); app.toast('Parol yangilandi'); }
      await connect(auth.remote());
    }
    mode = ''; Snd.done(); await app.look(); location.hash === '#kirish' ? app.go('bugun') : app.redraw();
  } catch (e) { say(e.message, 1); } finally { b.disabled = false; }
}
/* ---- everything done, by the date it was done ---- */
const pad = x => String(x).padStart(2, '0'), day = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }, hm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const MIN = { warm: 15, listen: 15, shadow: 15, grammar: 20, read: 15, input: 15, video: 10, talk: 30, write: 20, paper: 15, film: 40, uni: 20, talk2: 20, errors: 10 }, PIC = { talk: 'mic', talk2: 'talk', errors: 'flip', input: 'read' }, SK = { s: 'speaking', l: 'listening', r: 'reading', w: 'writing', g: 'grammar', v: 'vocabulary' };
const SPIC = { speaking: 'mic', listening: 'listen', reading: 'read', writing: 'write', grammar: 'grammar', vocabulary: 'warm' }, NAME = { speaking: 'Gapirish', listening: 'Tinglash', reading: "O'qish", writing: 'Yozish', grammar: 'Grammatika', vocabulary: "So'z" };
let sel = '', off = null;
function history() {
  const o = {}, add = (t, x) => { if (t > 0) (o[day(t)] ??= []).push({ t, ...x }); };
  for (const d in S.done) for (const k in S.done[d]) add(S.done[d][k], { title: app.taskName(k), info: `${d}-kun darsi`, k: hue(k), i: PIC[k] || k, m: MIN[k] || 10 });
  for (const k in S.lab) { const v = S.lab[k]; if (v && typeof v.best === 'number' && v.t) { const n = app.labName(k), s = app.skillOf(k); if (n) add(v.t, { title: n, info: `${Math.round(v.best * 100)}%`, en: /^m[rlw]\d/.test(k), k: hue(s), i: SPIC[s] || 'star', m: 0 }); } }
  for (const t of S.talk) add(t.id, { title: 'Artur bilan suhbat', info: t.band ? `${t.band} ball` : '', k: 'ks', i: 'talk', m: 0, say: t.m });
  return o;
}
const dayLog = (o, ds) => ds.length ? `<ol class="log">${ds.map((d, i) => { const l = o[d].sort((a, b) => b.t - a.t), m = l.reduce((a, x) => a + x.m, 0); return `<li style="--i:${i}"><time datetime="${d}"><span>${dateText(1, new Date(d + 'T12:00'))}</span><small>${m ? `${m} daq` : ''}</small></time><ul>${l.map(x => `<li class="${x.k}">${icon(x.i)}<div><b ${x.en ? 'lang="en"' : ''}>${esc(x.title)}</b>${x.info ? `<small>${esc(x.info)}</small>` : ''}</div><span>${hm(x.t)}</span></li>`).join('')}</ul></li>`; }).join('')}</ol>` : '';
function works() {
  const o = history(), all = Object.keys(o).sort().reverse(), now = new Date(), week = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - 6 + i); return d; }), sum = d => (o[day(d)] || []).reduce((a, x) => a + x.m, 0), top = Math.max(60, ...week.map(sum)), first = dateOf(1), last = dateOf(TOTAL), t = dateOf(today());
  const months = (last.getFullYear() - first.getFullYear()) * 12 + last.getMonth() - first.getMonth(); off ??= (t.getFullYear() - first.getFullYear()) * 12 + t.getMonth() - first.getMonth();
  const M = new Date(first.getFullYear(), first.getMonth() + off, 1), len = new Date(M.getFullYear(), M.getMonth() + 1, 0).getDate(), n0 = Math.round((M - first) / 864e5) + 1, from = Math.max(1, off ? 1 : first.getDate() - (first.getDay() + 6) % 7), lead = (new Date(M.getFullYear(), M.getMonth(), from).getDay() + 6) % 7;
  $('#works').innerHTML = `<div class="duo"><section class="panel"><h2>Shu hafta<small>${week.reduce((a, d) => a + sum(d), 0)} daq</small></h2><div class="week">${week.map((d, i) => { const l = o[day(d)] || [], by = {}; for (const x of l) if (x.m) by[x.k] = (by[x.k] || 0) + x.m; return `<button data-day="${day(d)}" aria-pressed="${sel === day(d)}" aria-label="${dateText(1, d)}: ${sum(d)} daqiqa"><span class="col">${Object.entries(by).map(([k, m], j) => `<i class="${k}" style="--h:${m / top};--i:${i + j}"></i>`).join('')}</span><b>${sum(d) || ''}</b><span>${['Ya', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'][d.getDay()]}</span></button>`; }).join('')}</div></section>
<section class="panel"><div class="mon"><button data-mon="-1" aria-label="Oldingi oy" ${off < 1 ? 'disabled' : ''}>${icon('next')}</button><span>${cap(['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'][M.getMonth()])}</span><button data-mon="1" aria-label="Keyingi oy" ${off >= months ? 'disabled' : ''}>${icon('next')}</button></div><div class="cal">${['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'].map(x => `<span>${x}</span>`).join('')}${'<em></em>'.repeat(lead)}${Array.from({ length: len - from + 1 }, (_, j) => { const x = from + j, n = n0 + x - 1; if (n < 1 || n > TOTAL) return `<em>${x}</em>`; const p = app.prog(n), k = day(dateOf(n)), v = p.done / p.all; return `<button data-day="${k}" data-n="${n}" aria-pressed="${sel === k}" aria-label="${dateText(n)}: ${p.done}/${p.all}" style="--v:${v}" class="${v > .55 ? 'hi' : ''} ${n === today() && dayNumber() > 0 ? 'cur' : ''}">${x}</button>`; }).join('')}</div></section></div>
<section class="panel"><h2>${sel ? dateText(1, new Date(sel + 'T12:00')) : 'Qilingan ishlar'}${sel ? '<button class="hint" data-day="" style="min-height:44px">Hammasi</button>' : ''}</h2>${sel ? dayLog(o, o[sel] ? [sel] : []) || '<p class="hint">Bu kuni hali ish yo\'q.</p>' : dayLog(o, all.slice(0, more)) || '<p class="hint">Birinchi bosqichni tugating, u shu yerda paydo bo\'ladi.</p>'}${!sel && all.length > more ? '<button class="line" id="lm" style="margin-top:14px">Oldingi kunlar</button>' : ''}</section>`;
}
let more = 1;
/* ---- medals: earned from real numbers, the others say how far they are ---- */
const medal = (k, i, t, have, want) => { const got = have >= want; return `<li class="${k} ${got ? '' : 'no'}"><svg viewBox="0 0 64 70" aria-hidden="true"><path class="rb" d="M18 38L10 66l12-5 7 9 6-22zM46 38l8 28-12-5-7 9-6-22z"/><circle class="m1" cx="32" cy="28" r="26"/><circle class="m2" cx="32" cy="28" r="19"/><g transform="translate(20 16)"><path class="m3" d="${icon(got ? i : 'lock').match(/ d="([^"]+)"/)[1]}"/></g></svg><span>${t}</span>${got ? '' : `<span style="font-variant-numeric:tabular-nums">${Math.min(have, want)}/${want}</span>`}</li>`; };
const voiceRows = c => { const l = Live.voices(), now = l.some(v => v.id === c.voice) ? c.voice : l[0].id; return l.map(v => `<label><input type="radio" name="voice" value="${esc(v.id)}" ${v.id === now ? 'checked' : ''}><span><b translate="no">${esc(v.name)}</b><br><small>${esc(v.about)}</small></span><button type="button" data-voice="${esc(v.id)}" aria-label="${esc(v.name)}: eshitish">${icon('play')}</button></label>`).join(''); };
const seg = (name, now, list) => `<div class="seg">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${String(now) === String(v) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`, sw = (id, on, t) => `<label class="sw"><span>${t}</span><input type="checkbox" role="switch" id="${id}" ${on ? 'checked' : ''}></label>`;
const LOCO = '<svg viewBox="0 0 62 30" aria-hidden="true"><path fill="#ffffffb0" d="M2 12h17v10H2z"/><path fill="#fff" d="M22 4h13v18H22zM35 11h18a4 4 0 014 4v7H35z"/><path fill="#ffc928" d="M20 2h17v3H20zM47 5h6l-1 6h-4z"/><g fill="#13224f" stroke="#fff" stroke-width="2"><circle cx="7" cy="24" r="4"/><circle cx="15" cy="24" r="4"/><circle cx="28" cy="23" r="5"/><circle cx="41" cy="24" r="4"/><circle cx="51" cy="24" r="4"/></g></svg>';
export function vMe(main) {
  const c = app.conf(), u = auth.user(), days = Array.from({ length: TOTAL }, (_, i) => i + 1), act = days.filter(app.active).length, talk = S.talk.reduce((a, x) => a + x.m, 0), st = G.stats(), full = days.filter(d => { const p = app.prog(d); return p.done >= p.all; }).length, stages = Object.values(S.done).reduce((a, x) => a + Object.values(x).filter(v => v > 0).length, 0), games = Object.keys(S.lab).filter(k => /^g-/.test(k) && S.lab[k]?.n).length, n = dayNumber(), run = app.streak();
  const fold = (id, k, i, t, body) => `<details id="f-${id}"><summary class="${k}">${icon(i)}<span>${t}</span>${icon('next')}</summary><div>${body}</div></details>`;
  main.innerHTML = `<div class="page wide"><header class="idcard"><div>${face(c)}<div><h1 id="hn" ${app.name() ? 'translate="no"' : ''}>${esc(app.name() || 'Profil')}</h1><p translate="no">${esc(c.phone)}</p>${u ? `<p translate="no">${esc(u.email)}</p>` : ''}</div></div><div class="road" style="--v:${Math.min(1, Math.max(0, n - 1) / (TOTAL - 1))}"><i></i>${LOCO}</div><div class="ends"><span>28-dekabr</span><span>${today()}/${TOTAL}</span><span>28-aprel</span></div></header><p class="hint" id="sync" role="status">${sync}</p>
<div class="stats">${[['kg', 'cal', act, 'faol kun'], ['ks', 'flame', run, 'kun ketma-ket'], ['kl', 'mic', talk, 'daqiqa suhbat'], ['kv', 'warm', st.met, "tanish so'z"]].map(([k, i, n, t]) => `<div class="${k}">${icon(i)}<b data-count="${n}">${n}</b><span>${t}</span></div>`).join('')}</div>
<div id="works"></div>
<div class="duo"><section class="panel"><h2>Ko'nikmalar</h2><div class="lvls">${Object.values(SK).map(k => { const v = app.road(k); return `<a class="${hue(k)}" href="#mashq-${k}">${icon(SPIC[k])}<span>${NAME[k]}</span><div class="meter"><i style="--v:${Math.max(.015, v)}"></i></div><span>${Math.round(v * 100)}%</span></a>`; }).join('')}</div></section>
<section class="panel"><h2>Medallar</h2><ul class="meds">${medal('kg', 'star', 'Birinchi qadam', stages, 1)}${medal('ks', 'flame', '7 kun ketma-ket', run, 7)}${medal('kr', 'tick', "10 to'liq kun", full, 10)}${medal('kv', 'warm', "100 so'z", st.met, 100)}${medal('kl', 'mic', '5 soat suhbat', talk, 300)}${medal('kw', 'play', "8 xil o'yin", games, 8)}</ul></section></div>
<div class="row"><a class="line" href="#sozlar" style="flex:1">So'zlarim</a><a class="line" href="#xatolar" style="flex:1">Xatolarim</a></div>
<div class="folds">${fold('id', 'kl', 'user', "Shaxsiy ma'lumot", `${field('nm', 'Ism', `value="${esc(c.name)}" placeholder="${esc(u?.name || '')}" autocomplete="given-name" maxlength="60"`)}${phone(c.phone)}<label class="f"><span>Artur siz haqingizda nimalarni bilsin?</span><textarea id="ab" rows="3" placeholder="Masalan: IT o'qiyman, sport va siyosatga qiziqaman, chet elda o'qimoqchiman">${esc(c.about)}</textarea></label>${c.photo ? '<button class="line" id="nop">Rasmni olib tashlash</button>' : ''}`)}
${fold('bell', 'kg', 'bell', 'Eslatma va tovushlar', `${sw('snd', c.sound !== false, 'Sayt tovushlari')}<p style="margin:14px 0 6px;font-weight:600">Eslatma ohangi</p><div class="tunes">${Snd.TUNES.map(([v, t]) => `<label><input type="radio" name="tune" value="${v}" ${(c.tune || 'tong') === v ? 'checked' : ''}><span>${t}</span><button type="button" data-tune="${v}" aria-label="${t}: eshitish">${icon('play')}</button></label>`).join('')}</div>
<div class="three">${field('rf', 'Boshlanishi', `type="time" value="${c.rem.from}"`)}${field('rt', 'Tugashi', `type="time" value="${c.rem.to}"`)}<label class="f"><span>Oralig'i</span><select id="re">${[1, 2, 3, 4, 5, 6].map(x => `<option value="${x}" ${x == c.rem.every ? 'selected' : ''}>har ${x} soat</option>`).join('')}</select></label></div><p><b id="rl" style="font-variant-numeric:tabular-nums"></b></p>${R.pushReady() ? `<div class="row"><button class="big" data-push>${icon('bell')}<span>${c.push ? 'Bildirishnomani yangilash' : 'Bildirishnomani yoqish'}</span></button>${c.push ? "<button class=\"line\" data-pushoff>O'chirish</button>" : ''}</div>${/iPhone|iPad/.test(navigator.userAgent) && !R.installed() ? "<p class='hint'>Avval Safari'da Ulashish tugmasini bosib, \"Bosh ekranga qo'shish\"ni tanlang. Keyin yorliqdan kirib, shu tugmani bosing.</p>" : ''}` : ''}<button class="line" data-cal>${icon('clock')}<span>Telefon kalendariga qo'shish</span></button><p class="hint" style="margin-top:12px">Sayt ochiq bo'lsa, tanlangan ohang chalinadi. Yopiq bo'lsa, telefoningizning o'z tovushi eshitiladi.</p>`)}
${fold('look', 'kw', 'palette', "Ko'rinish va til", `${seg('theme', c.theme, [['day', 'Kunduzgi'], ['night', 'Tungi'], ['auto', 'Avto']])}<div translate="no" style="margin-top:12px">${seg('lang', c.lang, [['uz', "O'zbek"], ['en', 'English'], ['ru', 'Русский']])}</div>`)}
${fold('time', 'kr', 'clock', 'Kunlik vaqt', seg('hours', c.hours, [2, 3, 4].map(h => [h, `${h} soat`])))}
${fold('key', 'ks', 'mic', 'Artur ovozi', `<p style="margin:0 0 6px;font-weight:600">O'ylab qolsam, Artur kutsin</p>${seg('wait', c.wait || 'calm', [['quick', 'Kamroq'], ['calm', "O'rtacha"], ['long', "Ko'proq"]])}${IN_CLAUDE ? '' : AI.key.get() ? `<p style="margin:16px 0 6px;font-weight:600">Ovozi</p><div class="tunes" id="voices">${voiceRows(c)}</div><p class="hint">Ovozni eshitish uchun internet kerak. Tanlov keyingi suhbatdan boshlab ishlaydi.</p><a class="line" href="#kalit">Kalitni almashtirish</a>` : `<p style="margin-top:14px">Jonli suhbat hali yoqilmagan.</p><a class="big" href="#kalit">Suhbatni yoqish</a>`}`)}
${fold('move', 'kv', 'swap', "Ma'lumotni ko'chirish", `<p>Boshqa versiyaga o'tsangiz, natijangizni shu kod bilan olib o'tasiz.</p><button class="line" data-dump>Koddan nusxa olish</button><label class="f"><span>Kodni qo'yish</span><textarea id="imp" rows="2" spellcheck="false"></textarea></label><button class="line" data-load>Yuklash</button>`)}</div>
<button class="line" data-out style="width:100%">${icon('door')}<span>Chiqish</span></button></div>`;
  works(); remLine(); if (!IN_CLAUDE && AI.key.get()) Live.findVoices(AI.key.get()).then(() => { const b = $('#voices'); if (b && !b.querySelector(':disabled')) b.innerHTML = voiceRows(app.conf()); }); app.count(main); const x = $('#nop'); if (x) x.onclick = () => { app.keep({ photo: '' }); vMe(main); };
}
document.addEventListener('click', e => { const b = e.target.closest('#works button'); if (!b) { const t = e.target.closest('[data-tune]'); if (t) { app.keep({ tune: t.dataset.tune }); t.closest('label').querySelector('input').checked = true; Snd.tune(t.dataset.tune); } const w = e.target.closest('[data-voice]'); if (w && !w.disabled) { app.keep({ voice: w.dataset.voice }); w.closest('label').querySelector('input').checked = true; w.disabled = true; Live.tryVoice(AI.key.get(), w.dataset.voice).then(ok => { w.disabled = false; if (!ok) app.toast("Ovoz ochilmadi. Birozdan keyin qayta urinib ko'ring.", 1); }); } return; } if (b.id === 'lm') more += 5; else if (b.dataset.mon) off += +b.dataset.mon; else { sel = b.dataset.day === sel ? '' : b.dataset.day; Snd.tick(); } works(); });
export const remLine = () => { const e = $('#rl'); if (e) e.textContent = R.times(app.conf().rem).join(', ') || "vaqt oralig'ini tekshiring"; };
// Fields of the profile save themselves as they are typed.
export function input(t) {
  if (t.id === 'tn' || t.id === 'tc') { if (t.id === 'tn') typed(t); else { typed($('#tn')); wrong(''); } if (!$('#auth')) { const n = number(); if (n.ok) { wrong(''); app.keep({ phone: n.text }); } } return true; }
  if (t.id === 'nm') { app.keep({ name: t.value.trim() }); $('#hn').textContent = app.name() || 'Profil'; }
  else if (t.id === 'ab') app.keep({ about: t.value.trim().slice(0, 500) }); else if (t.name === 'voice' || t.name === 'wait') app.keep({ [t.name]: t.value }); else if (t.name === 'hours') app.keep({ hours: +t.value }); else if (t.name === 'theme' || t.name === 'lang') { app.keep({ [t.name]: t.value }); app.look(); }
  else if (t.id === 'snd') { app.keep({ sound: t.checked }); Snd.enable(t.checked); Snd.good(); } else if (t.name === 'tune') { app.keep({ tune: t.value }); Snd.tune(t.value); }
  else if (/^r[fte]$/.test(t.id)) { app.keep({ rem: { from: $('#rf').value || '08:00', to: $('#rt').value || '22:00', every: +$('#re').value } }); remLine(); } else return false; return true;
}
document.addEventListener('focusout', e => { if (e.target.id === 'tn' && !$('#auth') && e.target.value) badPhone(); });
