// Speaking and listening through whatever this browser offers.
import { IN_CLAUDE } from './config.js';
const cap = n => IN_CLAUDE ? Promise.race([window.claude.use(n), new Promise(r => setTimeout(r, 8000, null))]).catch(() => null) : Promise.resolve(null);
let tts = null, dict = null;
export const ready = Promise.all([cap('tts').then(x => tts = x), cap('dictation').then(x => dict = x)]);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canHear = () => !!(dict || SR);
const british = () => { const v = speechSynthesis.getVoices(); return v.find(x => /en-GB/i.test(x.lang) && /daniel|arthur|male|ryan|george/i.test(x.name)) || v.find(x => /en-GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)); };
/* ---- Arthur's own voice: made on the device by voice-worker.js, so it never fights the microphone ---- */
let inlet = null, worker = null, state = 'off', part = 0, seq = 0, group = 0, ctx = null, meter = null, node = null, endPlay = null; const jobs = new Map(), kept = new Map(), watch = new Set(), levels = new Uint8Array(256);
export const own = () => ({ state, part }); export const onOwn = f => (watch.add(f), () => watch.delete(f)); const tell = () => watch.forEach(f => f(state, part));
let settle; const opened = new Promise(r => settle = r);
export function warm() {
  if (worker || state === 'failed') return opened; if (!window.Worker || !window.WebAssembly) { state = 'failed'; settle(false); return opened; } state = 'loading';
  const fail = () => { state = 'failed'; settle(false); jobs.forEach(j => j(null)); jobs.clear(); tell(); };
  try { worker = new Worker(new URL('./voice-worker.js', import.meta.url), { type: 'module' }); } catch { fail(); return opened; }
  worker.onerror = fail; worker.onmessage = ({ data: d }) => { if (d.load !== undefined) { part = d.load; tell(); } else if (d.ready) { state = 'ready'; part = 1; try { localStorage.setItem('speakwell-voice', 1); } catch { } settle(true); tell(); } else if (d.failed) fail(); else { jobs.get(d.id)?.(d.a || null); jobs.delete(d.id); } };
  return opened;
}
export const hadVoice = () => { try { return !!localStorage.getItem('speakwell-voice'); } catch { return false; } };
// A small recording booth: rumble out, some chest in, the metallic edge softened, gentle levelling and a trace of a furnished room.
function booth() {
  const eq = (type, f, gain, q = .8) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.gain.value = gain; b.Q.value = q; return b; };
  const chain = [eq('highpass', 75, 0, .7), eq('lowshelf', 190, 2.5), eq('peaking', 3300, -2.2, 1.1), eq('highshelf', 7200, 1.5)], c = ctx.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 2.2; c.attack.value = .012; c.release.value = .18; c.knee.value = 12;
  chain.reduce((a, b) => (a.connect(b), b)).connect(c); c.connect(meter);
  const n = ctx.sampleRate * .16 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.5; }
  const room = ctx.createConvolver(), wet = ctx.createGain(); room.buffer = ir; wet.gain.value = .05; c.connect(room); room.connect(wet); wet.connect(meter); return chain[0];
}
// Browsers allow sound only after a press, so every press wakes the audio line up.
export function unlock() { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); if (!meter) { meter = ctx.createAnalyser(); meter.fftSize = 512; meter.connect(ctx.destination); inlet = booth(); } } catch { } }
addEventListener('pointerdown', unlock, { capture: true, passive: true }); addEventListener('keydown', unlock, { capture: true });
const make = (text, rate, g) => { const k = rate + text; if (kept.has(k)) return Promise.resolve(kept.get(k)); return new Promise(ok => { const id = ++seq; jobs.set(id, a => { if (a && text.length < 160) { kept.set(k, a); if (kept.size > 60) kept.delete(kept.keys().next().value); } ok(a); }); worker.postMessage({ id, text, rate, group: g }); }); };
const sound = a => new Promise(ok => { unlock(); const b = ctx.createBuffer(1, a.length, 22050); b.copyToChannel(a, 0); const n = node = ctx.createBufferSource(); n.buffer = b; n.connect(inlet); const t = setTimeout(() => endPlay?.(), b.duration * 1000 + 1500); endPlay = () => { clearTimeout(t); if (node === n) { node = null; endPlay = null; } try { n.stop(); } catch { } ok(); }; n.onended = endPlay; n.start(); });
// How open the mouth is right now, read from the real sound.
export const level = () => { if (!node || !meter) return 0; meter.getByteTimeDomainData(levels); let e = 0; for (const v of levels) e += (v - 128) ** 2; return Math.min(1, Math.sqrt(e / levels.length) / 34); };
const drop = () => { if (group) worker?.postMessage({ drop: group }); group++; endPlay?.(); };
const pieces = t => t.match(/[^.!?…]+(?:[.!?…]+["'”)]*|$)\s*/g)?.map(x => x.trim()).filter(Boolean) || [];
// The silence after a line: short after a reaction, longer after a question or a long thought.
const breath = t => { const n = t.split(/\s+/).length; return (n < 5 ? 110 : /\?\W*$/.test(t) ? 260 : n > 14 ? 300 : 200) + Math.random() * 70; };
function ownStream(onLine, rate = 1) {
  drop(); const g = group; let n = 0, last = Promise.resolve();
  return { push(text) { const id = n++, a = make(text, rate, g); last = last.then(async () => { const x = await a; if (g !== group || !x) return; onLine(id); await sound(x); await new Promise(r => setTimeout(r, breath(text))); }); }, done: () => last, stop() { if (g === group) drop(); } };
}
export function speak(text, rate = 1) {
  stopAudio(); if (state === 'ready' || state === 'loading' && hadVoice()) return opened.then(ok => { if (!ok) return platform(text, rate); const s = ownStream(() => { }, Math.max(.6, rate)); pieces(text).forEach(p => s.push(p)); return s.done(); });
  if (state === 'off') warm(); return platform(text, rate);
}
function platform(text, rate) {
  if (tts) return tts.speak(text.slice(0, 2000), { rate: Math.max(.7, rate), language: 'en', voice: 'rounded' });
  if (!window.speechSynthesis || IN_CLAUDE) return warm().then(ok => { if (!ok) throw Error('no voice'); return speak(text, rate); });
  return new Promise((ok, no) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text), v = british(); if (v) u.voice = v; u.lang = 'en-GB'; u.rate = rate; u.onend = ok; u.onerror = no; speechSynthesis.speak(u); });
}
// Speaks sentence by sentence while the answer is still being written, so the first words are heard at once.
export function stream(onLine) {
  stopAudio(); if (state === 'ready') return ownStream(onLine);
  let n = 0, last = Promise.resolve(), dead = false, err = null;
  if (tts) return { push(text) { const id = n++; last = last.then(() => { if (dead) return; onLine(id); return tts.speak(text, { voice: 'rounded', language: 'en' }); }).catch(e => { if (e?.code !== 'viewer_stopped') err = e; }); }, done: () => last.then(() => { if (err) throw err; }), stop() { dead = true; try { tts.stop(); } catch { } } };
  if (!window.speechSynthesis || IN_CLAUDE) return { push() { onLine(n++); }, done: () => Promise.reject(Error('no voice')), stop() { } };
  speechSynthesis.cancel();
  return { push(text) { const id = n++; last = Promise.all([last, new Promise(ok => { const u = new SpeechSynthesisUtterance(text), v = british(); if (v) u.voice = v; u.lang = 'en-GB'; u.onstart = () => onLine(id); u.onend = u.onerror = () => ok(); speechSynthesis.speak(u); })]); }, done: () => last, stop() { speechSynthesis.cancel(); } };
}
export const hush = () => { try { tts?.stop(); } catch { } try { window.speechSynthesis?.cancel(); } catch { } stopAudio(); if (group) drop(); };
/* ---- one ear for a whole conversation ----
   Opened once by a press, closed once at the end. Between turns it is only paused: what it hears then is Arthur himself. */
const plain = t => t.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
export function unecho(text, spoken) {
  const raw = text.trim().split(/\s+/), t = raw.map(x => plain(x).join('')), s = plain(spoken); if (!s.length) return text; let cut = 0;
  for (let i = Math.max(0, s.length - 40); i < s.length; i++) { let k = 0; while (k < t.length && i + k < s.length && t[k] === s[i + k]) k++; if ((k >= 3 || k && i + k === s.length) && k > cut) cut = k; }
  return raw.slice(cut).join(' ');
}
export function openEar({ text, lost }) {
  let paused = true, closed = false, base = '', part = '', skip = '', spoken = '', since = 0;
  const out = () => { if (paused || closed) return; let t = part; if (skip) { if (t.startsWith(skip)) t = t.slice(skip.length); else skip = ''; } t = (base + ' ' + t).trim(); if (Date.now() - since < 6000) t = unecho(t, spoken); if (t) text(t); };
  const api = { hears: true, pause() { paused = true; base = ''; }, resume(said = '') { spoken = said; since = Date.now(); base = ''; skip = part; paused = false; }, close() { closed = true; } };
  if (dict) {
    let tries = 0, on = false; const go = () => { if (closed) return; const s = tries ? dict.start() : dict.start({ language: 'en' }); s.then(() => { on = true; tries = 0; }, e => { if (closed) return; if (!tries++ && !/no_gesture|denied|not_granted|not.allowed/.test(e?.code)) return go(); lost(e?.code || 'error'); }); };
    const offs = [dict.onPartial(({ text: t }) => { part = t; out(); }), dict.onFinal(({ text: t }) => { part = t; if (!paused) { out(); let x = skip && t.startsWith(skip) ? t.slice(skip.length) : t; if (Date.now() - since < 6000) x = unecho(x, spoken); base = (base + ' ' + x).trim(); } part = skip = ''; }), dict.onState(({ state: s, reason }) => { if (s === 'idle' && on && !closed) { on = false; part = skip = ''; go(); } })];
    const shut = api.close; api.close = () => { shut(); offs.forEach(f => f?.()); try { dict.stop()?.catch?.(() => { }); } catch { } }; api.retry = () => { tries = 0; go(); }; go(); return api;
  }
  let r = null, why = '', fast = 0; const run = () => {
    if (closed || paused || r) return; const me = r = new SR(), t0 = Date.now(); me.lang = 'en-GB'; me.continuous = true; me.interimResults = true; why = '';
    me.onresult = e => { if (r !== me) return; part = [...e.results].map(x => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); out(); }; me.onerror = e => why = e.error;
    me.onend = () => { if (r !== me) return; r = null; if (part && !paused) base = (base + ' ' + part).trim(); part = ''; if (closed || paused) return; if (/not-allowed|service|audio-capture/.test(why)) return lost('denied'); fast = Date.now() - t0 < 700 ? fast + 1 : 0; if (fast > 6) return lost(why || 'error'); setTimeout(run, 160 + fast * 300); }; try { me.start(); } catch { r = null; setTimeout(run, 400); } };
  const { pause, resume, close } = api, off = () => { const x = r; r = null; part = ''; try { x?.abort(); } catch { } };
  api.pause = () => { pause(); off(); }; api.resume = s => { resume(s); skip = ''; run(); }; api.close = () => { close(); off(); }; api.retry = () => { fast = 0; run(); }; return api;
}
// listen({text, final}) → {stop}
export function listen(on, end) {
  let base = '';
  if (dict) {
    const offs = [dict.onPartial(({ text }) => on((base + ' ' + text).trim())), dict.onFinal(({ text }) => { base = (base + ' ' + text).trim(); on(base); }), dict.onState(({ state, reason }) => { if (state === 'idle') { offs.forEach(f => f?.()); end(reason); } })];
    dict.start({ language: 'en' }).catch(() => dict.start()).catch(e => { offs.forEach(f => f?.()); end(e.code || 'error'); });
    return { stop: () => dict.stop() };
  }
  const r = new SR(); r.lang = 'en-GB'; r.continuous = true; r.interimResults = true; let why = 'stopped';
  r.onresult = e => { let a = ''; for (const x of e.results) a += x[0].transcript + ' '; on(a.replace(/\s+/g, ' ').trim()); };
  r.onerror = e => why = e.error; r.onend = () => end(why); r.start();
  return { stop: async () => r.stop() };
}
// Lesson audio: whole files are kept as blobs so that one sentence can be cut out exactly.
const files = new Map(); let au = null, tick = 0;
const file = n => { if (!files.has(n)) files.set(n, fetch(`audio/${n}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }))).catch(e => { files.delete(n); throw e; })); return files.get(n); };
export const preload = n => file(n).catch(() => { });
export function stopAudio() { au?.pause(); au?.done?.(); au = null; clearInterval(tick); }
export async function play(name, from = 0, to = Infinity, rate = 1, onTime) {
  stopAudio(); const x = new Audio(); au = x; x.src = await file(name); if (au !== x) return;
  x.playbackRate = rate; x.currentTime = from; await x.play();
  return new Promise(ok => { x.done = ok; tick = setInterval(() => { onTime?.(x.currentTime, x.duration); if (x.currentTime >= to || x.ended) stopAudio(); }, 40); });
}
// Record yourself and compare with the model.
export async function record() {
  const st = await navigator.mediaDevices.getUserMedia({ audio: true }), m = new MediaRecorder(st), parts = [];
  m.ondataavailable = e => parts.push(e.data); m.start();
  return () => new Promise(ok => { m.onstop = () => { st.getTracks().forEach(t => t.stop()); ok(URL.createObjectURL(new Blob(parts, { type: m.mimeType }))); }; m.stop(); });
}
