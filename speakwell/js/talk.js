// The conversation screen. One button starts it; Arthur works out the subject himself.
// Two engines: Gemini Live (real voice call) with the learner's key, or listen → think → speak in sentences.
import { IN_CLAUDE } from './config.js';
import { $, esc } from './util.js';
import { S, save, mark, addErrors } from './store.js';
import { Live, WAIT, findVoices } from './live.js';
import { Living } from './living.js';
import { icon } from './art.js';
import * as V from './voice.js';
import * as AI from './ai.js';
import * as G from './games.js';
let app = null, talk = null, call = null, face = null, raf = 0;
export const setup = o => app = o;
try { talk = JSON.parse(sessionStorage.getItem('speakwell-talk')); } catch { }
const keep = () => { try { sessionStorage.setItem('speakwell-talk', JSON.stringify(talk)); } catch { } };
const TAIL = /\n\s*\**(FIX|TOPIC):/;
export const split = t => { const i = ('\n' + t).search(TAIL), say = i < 0 ? t : t.slice(0, Math.max(0, i - 1)), rest = i < 0 ? '' : t.slice(Math.max(0, i - 1)); return { say: say.trim(), topic: rest.match(/TOPIC:\**\s*(.+)/)?.[1].trim() || '', fix: [...rest.matchAll(/FIX:\**\s*(.+?)\s*=>\s*(.+?)\s*(?:\|\s*(.+))?$/gm)].map(m => ({ bad: m[1].replace(/^"|"$/g, ''), good: m[2].replace(/^"|"$/g, ''), why: m[3] || '' })) }; };
const fixHtml = f => `<div class="fix"><s lang="en">${esc(f.bad)}</s><b lang="en">${esc(f.good)}</b><span>${esc(f.why)}</span></div>`;
const bubble = t => { if (t.role === 'user' && t.content.startsWith('(')) return ''; const r = t.role === 'user' ? { say: t.content, fix: [] } : split(t.content); return `<div class="b ${t.role === 'user' ? 'me' : 'him'}"><p lang="en">${esc(r.say) || '…'}</p>${[...r.fix, ...(t.notes || [])].map(fixHtml).join('')}${t.role === 'user' ? '' : `<button class="say" data-speak aria-label="Qayta eshitish">${icon('play')}</button>`}</div>`; };
const system = mode => AI.ARTHUR({ name: app.name(), about: app.conf().about, day: talk.n, topic: talk.brief, grammar: app.title(talk.n).g, words: G.ofDay(talk.n).slice(0, 5).map(x => x.w[0]).join(', '), errors: S.err.slice(-5).map(e => `"${e.bad}" (should be "${e.good}")`).join('; '), mode });
const state = t => { const e = $('#st'); if (e) e.textContent = t; };
const him = t => { const e = $('.subs .him'); if (e) e.innerHTML = t.split(/(?<=\s)/).map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(''); };
const you = t => { const e = $('.subs .you'); if (e) e.textContent = t; };
const about = t => { const e = $('.about'); if (e && t) { if (e.textContent !== t) { e.textContent = t; e.hidden = false; } talk.topic = t; } };
const tip = f => { const e = $('.subs .tip'); if (!e) return; e.hidden = !f; if (f) { e.innerHTML = `<b lang="en">${esc(f.good)}</b><br><span class="hint">${esc(f.why)}</span>`; clearTimeout(tip.t); tip.t = setTimeout(() => e.hidden = true, 9000); } };
const phase = p => { const r = $('#talk'); if (!r) return; r.classList.toggle('live', p !== 'idle'); r.classList.toggle('thinking', p === 'think'); if (face) face.talk = p === 'speak'; $('.go .i')?.replaceWith(Object.assign(document.createElement('template'), { innerHTML: icon(p === 'think' ? 'clock' : p === 'speak' ? 'stop' : 'mic') }).content); };
const GREET = ["Hello NAME! Good to see you. What's on your mind today?", "Hi NAME! Come in, sit down. How has your day been?", "Hey NAME! I've been looking forward to this. What shall we talk about?", "Good to hear from you, NAME! What's the best thing that happened today?"];

export function vTalk(main, { n, k, brief = '', hint = '', back }) {
  if (!talk || talk.n !== n || talk.k !== k) { hang(); talk = { n, k, t0: 0, turns: [] }; } talk.brief = brief;
  const last = talk.turns.at(-1), can = AI.canAsk() || IN_CLAUDE;
  main.innerHTML = `<div class="talk" id="talk"><div data-hold></div><div class="who"><a href="#${back}" aria-label="Orqaga">${icon('back')}</a><span class="about" ${talk.topic ? '' : 'hidden'}>${esc(talk.topic || '')}</span><div><button data-type aria-label="Yozib gaplashish">${icon('keys')}</button><button data-log aria-label="Butun suhbat">${icon('list')}</button></div></div>
<div class="subs"><p class="you" lang="en"></p><p class="him" lang="en" aria-live="polite">${last?.role === 'assistant' ? esc(split(last.content).say.slice(-220)) : 'Talk to me about anything.'}</p><p class="tip" hidden></p>${!last && hint ? `<p class="hint">Fikr kelmasa: <span lang="en">${esc(hint)}</span></p>` : ''}</div>
<form id="say" hidden><textarea id="msg" rows="1" lang="en" placeholder="Inglizcha yozing" aria-label="Xabar"></textarea><button class="send" aria-label="Yuborish">${icon('send')}</button></form>
<div class="orb">${can ? `<button class="go" data-go>${icon('mic')}<span>${last ? 'Davom etish' : 'Suhbatni boshlash'}</span></button>` : `<a class="go" href="#kalit" style="text-decoration:none">${icon('mic')}<span>Suhbatni yoqish</span></a>`}<p id="st" role="status">${can ? (last ? '' : "Bir marta bosing va gaplashavering.") : 'Bir martalik sozlash, 2 daqiqa, bepul.'}</p><div class="bar"><button class="line" data-hangup>Tugatish</button></div></div></div>`;
  const box = $('[data-hold]'); box.setAttribute('data-living', ''); face = new Living(box, 'arthur', { foc: [.487, .5], fade: innerHeight > innerWidth ? .5 : .55, zoom: 1.02, max: 1.6 }); face.meter = () => call?.live ? call.live.level() : V.own().state === 'ready' ? V.level() : Math.max(0, .42 + .4 * Math.sin(performance.now() / 76) + .3 * Math.sin(performance.now() / 130));
  if (!IN_CLAUDE && AI.key.get()) findVoices(AI.key.get()); // before the press: on iPhone nothing may stand between the press and the microphone
  if (IN_CLAUDE || !AI.key.get()) { V.warm(); offVoice?.(); offVoice = V.onOwn((s, p) => { if (!call && s === 'loading' && p < 1) state(`Artur ovozi yuklanmoqda, ${Math.round(p * 100)}%. Bu faqat birinchi marta`); else if (!call && s === 'ready' && $('#st')?.textContent.startsWith('Artur ovozi')) state(''); }); }
}
let offVoice = null;
export function leave() { hang(); offVoice?.(); offVoice = null; face?.stop(); face = null; }
/* ---- the loop: one press opens it, "Tugatish" closes it, no presses in between ---- */
export function press() {
  if (!call) return begin(); const c = call;
  if (c.live) { if (c.live.held && !c.live.busy()) return; if (c.live.cut() || c.live.done(true)) return; c.live.muted = !c.live.muted; return state(c.live.muted ? "Mikrofon o'chiq. Yoqish uchun bosing" : LISTENING); }
  if (c.stage === 'speak') { c.cut = true; c.out?.stop(); V.hush(); return listen(); } if (c.stage === 'listen' && c.said?.trim()) return finishTurn(); if (c.stage === 'rest') { c.ear?.retry?.(); return listen(); }
}
async function begin() {
  V.unlock(); V.hush(); talk.t0 ||= Date.now(); const c = call = { stage: 'start' }; document.querySelectorAll('.subs .hint').forEach(e => e.remove());
  if (!IN_CLAUDE && AI.key.get()) return goLive(); return turnByTurn(c);
}
// Listen, think, speak. Also takes over when a live call cannot go on, so the talk never stops half-way.
async function turnByTurn(c) {
  // the microphone opens inside this press and stays open until the end
  if (V.canHear()) c.ear = V.openEar({ text: t => heard(c, t), lost: why => { if (call !== c) return; c.lost = why; if (c.stage === 'listen') rest(c); } });
  if (V.own().state !== 'ready') { phase('think'); const show = () => { const { part } = V.own(); state(`Artur ovozi yuklanmoqda, ${Math.round(part * 100)}%. Bu faqat birinchi marta`); }; show(); const tm = setInterval(show, 300); let p = -1, still = 0; await Promise.race([V.warm(), new Promise(r => { const w = setInterval(() => { const q = V.own().part; still = q === p ? still + 1 : 0; p = q; if (still > 25 || call !== c) { clearInterval(w); r(); } }, 1000); })]); clearInterval(tm); if (call !== c) return; state(''); }
  const open = talk.turns.at(-1); if (open?.role === 'user') { talk.turns.pop(); return answer(open.content); } if (open) return listen();
  // the first words need no thinking time
  const t = GREET[Math.random() * GREET.length | 0].replace(/ NAME/g, app.name() ? ' ' + app.name() : '').replace('NAME', app.name() || 'friend'); talk.turns.push({ role: 'assistant', content: t }); keep(); say(t);
}
const say = t => { const l = t.match(/[^.!?]+[.!?]+\s*/g)?.map(x => x.trim()) || [t]; him(l[0]); return voice(V.stream(i => l[i] && him(l[i])), l, true); };
async function voice(out, parts, end) { const c = call; if (!c) return; c.out = out; c.stage = 'speak'; c.ear?.pause(); phase('speak'); state("Artur gapiryapti. Gapini bo'lish uchun bosing"); parts.forEach(p => out.push(p)); if (!end) return; try { if (!app.conf().quiet) await out.done(); } catch { } if (call === c && c.stage === 'speak' && !c.cut) listen(); }
const lastSaid = () => split(talk.turns.findLast(t => t.role === 'assistant')?.content || '').say;
function rest(c) {
  c.stage = 'rest'; phase('rest'); if (/denied|not.allowed|not_granted|unavailable/.test(c.lost)) { state("Mikrofonga ruxsat yo'q. Brauzer sozlamasidan yoqing yoki yozing."); $('#say').hidden = false; } else state("Brauzer mikrofonni o'chirdi. Bir marta bosing, davom etamiz");
}
function heard(c, t) { if (call !== c || c.stage !== 'listen' || t === c.said) return; c.said = t; c.beat = 1; you(t); clearTimeout(c.idle); clearTimeout(c.wait); c.wait = setTimeout(finishTurn, pause(t)); }
function listen() {
  const c = call; if (!c) return; c.cut = false; c.said = ''; if (!c.ear) { c.stage = 'rest'; phase('rest'); $('#say').hidden = false; $('#msg').focus(); return state('Bu brauzer ovozni tanimaydi. Chrome yoki Safari oching yoki shu yerga yozing'); }
  c.stage = 'listen'; phase('listen'); you(''); state(LISTENING); if (c.lost) { const w = c.lost; c.lost = ''; if (/denied|not.allowed|not_granted|unavailable/.test(w)) { c.lost = w; return rest(c); } }
  cancelAnimationFrame(raf); const pulse = () => { if (call !== c || c.stage !== 'listen') return; c.beat = (c.beat || 0) * .93; $('.go')?.style.setProperty('--l', Math.max(c.beat, .12 + .08 * Math.sin(performance.now() / 420))); raf = requestAnimationFrame(pulse); }; pulse();
  c.ear.resume(lastSaid()); clearTimeout(c.idle); if ((c.nudged || 0) < 2) c.idle = setTimeout(() => { if (call !== c || c.stage !== 'listen' || c.said) return; c.ear.pause(); say(NUDGE[c.nudged = (c.nudged || 0) + 1, (Math.random() * NUDGE.length) | 0]); }, 22000);
}
const NUDGE = ["Take your time. Just say the first thing that comes to mind.", "I'm still here. Even one short sentence is fine.", "No rush. You could start with: I think."];
const LISTENING = "Shoshilmang, kutaman. Gapingiz tugasa, bosishingiz ham mumkin";
// A learner stops to think: wait much longer after an unfinished phrase. This recogniser writes no full stops, so length and the last word decide.
const pause = t => { const w = WAIT[app.conf().wait] || WAIT.calm, n = t.trim().split(/\s+/).length; return /\b(and|but|because|so|or|the|a|an|to|of|in|on|at|um+|uh+|er+|i|is|are|was|were|am|have|has|my|your|that|which|when|if|with|for|like|very|about|think|mean|example)$/i.test(t.trim()) ? w[2] : n > 7 ? w[0] + 300 : w[1] - 500; };
function finishTurn() { const c = call; if (!c || c.stage !== 'listen') return; const t = c.said.trim(); if (!t) return; c.nudged = 0; answer(t); }
export async function answer(text) {
  text = text.trim(); if (!text) return; if (!call) { call = { stage: 'think' }; talk.t0 ||= Date.now(); } const c = call, my = talk; if (c.live) return c.live.say?.(text); clearTimeout(c.wait); clearTimeout(c.idle); c.ear?.pause(); V.hush(); c.stage = 'think'; c.cut = false; phase('think'); you(text); state('');
  my.turns.push({ role: 'user', content: text }); let out = null, sent = 0, n = 0; const lines = [], quiet = app.conf().quiet;
  const feed = (say, end) => { const rest = say.slice(sent); const re = end ? /[^.!?…]+(?:[.!?…]+["'”)]*|$)\s*/g : /[^.!?…]+[.!?…]+["'”)]*\s+/g; for (const m of rest.matchAll(re)) { const s = m[0].trim(); sent += m[0].length; if (!s) continue; lines.push(s); if (c.cut || call !== c) return; if (quiet) { him(lines.join(' ')); continue; } if (!out) { him(s); out = V.stream(i => lines[i] && him(lines[i])); voice(out, [s]); } else out.push(s); n++; } };
  try {
    const hist = my.turns.slice(-16).map(t => t.role === 'user' ? { role: 'user', content: t.content } : { role: 'assistant', content: split(t.content).say }); if (hist[0].role !== 'user') hist.unshift({ role: 'user', content: '(The student has just joined.)' });
    const full = await AI.chat(system('text'), hist, { search: my.web, onText: t => { if (t !== 'Thinking...') feed(split(t).say); } }), r = split(full); feed(r.say, true);
    my.turns.push({ role: 'assistant', content: full }); keep(); if (r.fix.length) { addErrors(r.fix, my.n); if (my === talk) tip(r.fix[0]); } if (my === talk) about(r.topic); if (call !== c) return; if (out && !c.cut) voice(out, [], true); else if (!c.cut) listen();
  } catch (e) { my.turns.pop(); if (call !== c) return; c.stage = 'rest'; phase('rest'); state(AI.explain(e) + ' Qayta aytish uchun bosing'); }
}
/* ---- a real call ---- */
async function goLive() {
  const c = call, my = talk; state('Ulanmoqda…'); phase('think'); let seen = 0, busy = 0, lastNote = 0;
  const note = async () => { const u = my.turns.filter(t => t.role === 'user'), t = u.at(-1); if (busy || !t || u.length === seen || t.content.split(/\s+/).length < 6 || Date.now() - lastNote < 15000) return; busy = 1; seen = u.length; lastNote = Date.now(); try { const r = await AI.askJson(AI.notePrompt(t.content), { quick: true }); if (my === talk) { about(String(r.topic || '')); if (r.fix?.good) { addErrors([r.fix], my.n); tip(r.fix); } } } catch { } busy = 0; };
  const o = app.conf();
  c.live = new Live({ key: AI.key.get(), voice: o.voice, wait: o.wait, system: system('live') + (my.turns.length ? '\nEARLIER IN THIS CONVERSATION:\n' + my.turns.slice(-8).map(t => (t.role === 'user' ? 'Student: ' : 'You: ') + split(t.content).say).join('\n') : ''), on: {
    state: s => { if (call !== c) return; phase(s === 'speaking' ? 'speak' : s === 'thinking' ? 'think' : 'listen'); if (s === 'listening') note(); state(s === 'speaking' ? "Artur gapiryapti, gapini bo'lsangiz ham bo'ladi" : s === 'thinking' ? '' : LISTENING); },
    text: t => { my.turns = [...(c.old ||= my.turns.slice()), ...t.map(x => ({ ...x }))]; keep(); const a = t.at(-1); if (my !== talk) return; if (a.role === 'user') you(a.content.slice(-160)); else { const s = a.content.match(/[^.!?]+[.!?]*/g)?.slice(-2).join('').trim() || a.content, e = $('.subs .him'); if (e) e.textContent = s; } },
    end: why => { if (call !== c) return; if (/api.?key/i.test(why)) { call = null; phase('idle'); return state(AI.explain({ code: 'key' })); } c.live = null; turnByTurn(c); } } });
  const beat = () => { if (call !== c || !c.live) return; $('.go')?.style.setProperty('--l', c.live.hear?.() || 0); requestAnimationFrame(beat); }; beat();
  try { await c.live.start(); } catch (e) { if (call !== c) return; if (/NotAllowed/.test(e.name)) { hang(); return state('Mikrofonga ruxsat bering va qayta bosing.'); } c.live?.stop(); c.live = null; turnByTurn(c); }
}
export function hang() { if (!call) return; const c = call; clearTimeout(c.wait); clearTimeout(c.idle); call = null; c.ear?.close(); c.out?.stop(); c.live?.stop(); V.hush(); phase('idle'); }
export function finish() { hang(); state(''); const g = $('.go span'); if (g) g.textContent = 'Davom etish'; if (talk.turns.filter(t => t.role === 'user').length) review(); }
/* ---- transcript and review ---- */
export function drawer(html) { $('.drawer')?.remove(); const d = document.createElement('section'); d.className = 'drawer'; d.innerHTML = `<div><button class="round x" data-close aria-label="Yopish">${icon('stop')}</button>${html}</div>`; d.querySelector('.x').innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'; $('#main').append(d); return d; }
export const log = () => drawer(`<h2>Butun suhbat</h2>${talk.turns.map(bubble).join('') || "<p>Hali gap yo'q.</p>"}<div class="row"><label><input type="checkbox" id="mute" ${app.conf().quiet ? '' : 'checked'}> Ovozda javob</label>${AI.engine() === 'claude' ? `<label><input type="checkbox" id="web" ${talk.web ? 'checked' : ''}> Yangiliklarni internetdan qidirsin (sekinroq)</label>` : ''}</div>${talk.turns.length > 1 ? '<div class="row"><button class="line" data-review>Tahlil qilish</button><button class="line" data-newtalk>Yangi suhbat</button></div>' : ''}`);
export const web = on => { talk.web = on; keep(); };
export const fresh = () => { const { n, k } = talk; hang(); talk = { n, k, t0: 0, turns: [] }; keep(); };
export const again = b => V.speak(b.parentElement.querySelector('p').textContent).catch(() => { });
export async function review() {
  const my = talk, m = Math.max(1, Math.round((Date.now() - (my.t0 || Date.now())) / 6e4)), d = drawer('<h2>Suhbat tahlili</h2><p>Artur suhbatni tahlil qilyapti…</p>'), box = d.firstElementChild;
  try {
    const r = await AI.askJson(AI.reviewPrompt(my.turns, my.n)); addErrors(r.errors || [], my.n);
    S.talk.push({ id: Date.now(), n: my.n, k: my.k, m, w: my.turns.filter(t => t.role === 'user').map(t => t.content).join(' ').split(/\s+/).length, sum: String(r.summary || ''), band: +r.band || 0 }); S.talk = S.talk.slice(-200); save('talk'); if (/^(day|free)$/.test(my.k)) mark(my.n, my.k === 'day' ? 'talk' : 'talk2'); else if (my.k.startsWith('lab-')) app.score(my.k.slice(4), 1);
    if (!d.isConnected) return; box.insertAdjacentHTML('beforeend', `<div class="fbk">${+r.band ? `<div class="band"><b>${esc(r.band)}</b><span><span>IELTS speaking, taxminiy ball. Maqsad 8,5–9.</span><br><span>Ravonlik</span> ${esc(r.parts?.fluency ?? '–')}, <span>so'z boyligi</span> ${esc(r.parts?.vocabulary ?? '–')}, <span>grammatika</span> ${esc(r.parts?.grammar ?? '–')}</span></div>` : ''}<p>${esc(r.summary)}</p>${r.step ? `<p><b>Ballni eng ko'p ko'taradigan qadam:</b> <span>${esc(r.step)}</span></p>` : ''}${r.model?.nine ? `<h3>Shu javob 9 ballda</h3><p class="hint" lang="en">${esc(r.model.asked)}</p><div class="fix"><s lang="en">${esc(r.model.said)}</s><b lang="en" id="nine">${esc(r.model.nine)}</b></div><button class="line" data-hearw="${esc(r.model.nine)}">${icon('play')}<span>Eshitib, qaytarish</span></button>` : ''}${(r.errors || []).map(fixHtml).join('')}${(r.better || []).length ? '<h3>Tabiiyroq variant</h3>' + r.better.map(e => fixHtml({ bad: e.said, good: e.native, why: '' })).join('') : ''}<p><b>Ertaga:</b> ${esc(r.task)}</p></div><div class="row">${app.after(my)}<button class="line" data-newtalk>Yangi suhbat</button></div>`); box.children[2].remove();
  } catch (e) { if (d.isConnected) box.children[2].textContent = AI.explain(e); }
}
