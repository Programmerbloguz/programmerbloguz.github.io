// Real-time voice with Gemini Live: microphone in, native speech out, interruptible.
import { LIVE_MODELS } from './config.js';
const HOST = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=';
const WORKLET = `registerProcessor('mic', class extends AudioWorkletProcessor {
  constructor() { super(); this.r = sampleRate / 16000; this.p = 0; this.o = []; }
  process([i]) { const c = i[0]; if (!c) return true;
    for (; this.p < c.length; this.p += this.r) this.o.push(c[this.p | 0]);
    this.p -= c.length;
    if (this.o.length >= 640) { const b = new Int16Array(this.o.length); this.o.forEach((v, n) => b[n] = Math.max(-1, Math.min(1, v)) * 32767); this.port.postMessage(b.buffer, [b.buffer]); this.o = []; }
    return true; } });`;
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
/* ---- voices ----
   Google keeps a library with real British voices. Not every key may use it, so four studio voices with a British setting stand behind it. */
export const STUDIO = [['Algieba', 'Silliq va sokin'], ['Achird', 'Samimiy'], ['Umbriel', 'Bosiq, shoshilmaydi'], ['Iapetus', 'Aniq va tiniq']].map(([id, about]) => ({ id, name: id, about }));
const SHELF = 'speakwell-voices', studio = id => STUDIO.some(v => v.id === id);
const read = () => { try { return JSON.parse(localStorage.getItem(SHELF)) || {}; } catch { return {}; } }, write = o => { try { localStorage.setItem(SHELF, JSON.stringify(o)); } catch { } };
const SOFT = [[/soft|gentle|warm|calm|quiet|sooth|mellow/i, 3], [/natural|friend|convers|relax|approach|easy/i, 2], [/tutor|teach|educat|instruct/i, 2], [/\bold\b|elder|gravel|energetic|excit|villain|character|command|announc/i, -3]];
export const voices = () => { const { list = [], off } = read(); return off ? STUDIO : [...list, ...STUDIO]; };
export async function findVoices(key) {
  const had = read(); if (had.t > Date.now() - 6048e5) return voices();
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/voices?type=prebuilt&language_code=en-GB&gender=male&page_size=200', { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(4000) }); if (!r.ok) throw Error(r.status);
    const all = (await r.json()).voices || [], of = (v, a, b) => String(v[a] ?? v[b] ?? '');
    const list = all.filter(v => /^en-gb/i.test(of(v, 'language_code', 'languageCode') || v.id) && /^male/i.test(of(v, 'gender', 'gender'))).map(v => { const about = of(v, 'description', 'description'), t = about + ' ' + v.id + ' ' + [v.persona, v.pitch, v.contexts].flat().join(' '); return { id: String(v.id || v.name).replace(/^voices\//, ''), name: of(v, 'display_name', 'displayName') || v.id, about: about.slice(0, 70), n: SOFT.reduce((a, [re, w]) => a + (re.test(t) ? w : 0), 0) }; }).filter(v => v.n >= 0).sort((a, b) => b.n - a.n).slice(0, 4);
    write({ t: Date.now(), list });
  } catch { write({ ...had, t: Date.now() - 6048e5 + 36e5 }); }
  return voices();
}
/* ---- whose turn is it ----
   A learner stops in the middle of a sentence to think. So the end of a turn is judged here: soon after a finished sentence, much later after an unfinished one.
   The server only steps in when this judge hears no silence at all, for example in a noisy street. Times in ms: finished, unsure, unfinished. */
export const WAIT = { quick: [1100, 1900, 3000], calm: [1900, 2700, 4600], long: [2900, 4500, 6800] };
const word = l => new RegExp(`(?:^|\\s)(?:${l})\\W*$`, 'i'), HANGING = word("and|but|because|or|if|the|a|an|of|um+|uh+|er+|erm|hmm+|my|your|our|their|very|i think|i mean|for example"), OPEN = word("so|when|that|which|who|to|in|on|at|for|from|with|about|like|than|as|well|i|i'm|he|she|it|it's|we|they|you|is|are|was|were|am|be|have|has|had|do|does|did|can|could|will|would|should|his|her|really|maybe|also|then|not|don't|you know|usually|sometimes");
export function patience(text, voiced, how = 'calm') {
  const w = WAIT[how] || WAIT.calm, t = text.trim(), n = t.split(/\s+/).filter(Boolean).length, shut = /[^.][.?!]["'”)]*$/.test(t);
  if (/(,|…|\.\.|-)$/.test(t) || HANGING.test(t) || !shut && OPEN.test(t)) return w[2]; if (shut && n >= 5) return w[0]; return !t && voiced > 4000 ? w[2] : w[1];
}
export class Live {
  constructor({ key, system, on, voice = '', wait = 'calm', hello = '' }) { const v = voices(); Object.assign(this, { key, system, on, hello, how: wait, voice: (v.find(x => x.id === voice) || v[0]).id, floor: .004, still: 0, voiced: 0, loud: 0, extra: 0, held: null, turns: [], nodes: new Set(), next: 0, handle: null, model: 0, fails: 0, open: false, muted: false }); }
  // Call from a tap: iPhone only unlocks sound inside one.
  async start({ mic = true } = {}) {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); if (!mic) { this.out = this.ctx.createAnalyser(); this.out.connect(this.ctx.destination); return this.dial(); }
    this.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    this.out = this.ctx.createAnalyser(); this.out.fftSize = 256; this.out.connect(this.ctx.destination);
    const u = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' })); await this.ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u);
    const src = this.ctx.createMediaStreamSource(this.mic), w = new AudioWorkletNode(this.ctx, 'mic', { numberOfOutputs: 0 });
    w.port.onmessage = e => { if (this.open && !this.muted) this.hears(e.data); };
    src.connect(w); this.ear = this.ctx.createAnalyser(); this.ear.fftSize = 256; src.connect(this.ear); this.dial();
  }
  // One 40 ms piece from the microphone.
  hears(buf) {
    const a = new Int16Array(buf); let e = 0; for (const v of a) e += v * v; const r = Math.sqrt(e / a.length) / 32768, ms = a.length / 16;
    this.floor = r < this.floor ? this.floor * .9 + r * .1 : Math.min(.03, this.floor + (r - this.floor) * .004); const talk = r > Math.max(.009, this.floor * 3.2);
    this.loud = talk ? this.loud + ms : Math.max(0, this.loud - ms); if (talk) this.still = 0; else this.still += ms;
    if (this.held) { this.held.push(buf); if (this.held.length > 12) this.held.shift(); if (this.loud < 160) return; if (Date.now() - this.ended1 < 2500) this.extra = Math.min(2000, this.extra + 500); this.resume(); return; }
    this.pass(buf); if (this.busy()) { this.voiced = 0; return; } if (talk) this.voiced += ms;
    if (this.voiced > 240 && this.still >= patience(this.said(), this.voiced, this.how) + this.extra) this.done();
  }
  pass(buf) { this.send({ realtimeInput: { audio: { data: b64(buf), mimeType: 'audio/pcm;rate=16000' } } }); }
  resume() { const h = this.held; this.held = null; clearTimeout(this.nudge); if (!this.busy()) this.voiced = Math.max(this.voiced, this.loud); h?.forEach(b => this.pass(b)); }
  busy() { return this.nodes.size > 0 || this.replying && !this.drop; }
  said() { const l = this.turns.at(-1); return ((l?.role === 'user' ? l.content : '') + (this.partial || '')).slice(-300); }
  // The learner has finished: tell the server at once, so the answer still comes fast. Also called by a press on the big button.
  done(asked) {
    if (this.held || this.busy() || !this.voiced && !(asked && this.said().trim())) return false; this.voiced = 0; this.ended1 = Date.now(); this.held = []; this.send({ realtimeInput: { audioStreamEnd: true } }); this.on.state?.('thinking');
    clearTimeout(this.nudge); this.nudge = setTimeout(() => { if (!this.ended && !this.busy()) this.send({ realtimeInput: { text: "(Please answer the student's last turn now.)" } }); }, 7000); return true;
  }
  // Stop Arthur's voice by hand; what is left of this answer is thrown away.
  cut() { if (!this.busy()) return false; this.drop = this.replying; this.silence(); if (this.held) this.resume(); this.on.state?.('listening'); return true; }
  send(o) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(o)); }
  dial() {
    const ws = this.ws = new WebSocket(HOST + encodeURIComponent(this.key)); ws.binaryType = 'arraybuffer'; clearTimeout(this.late); this.late = setTimeout(() => { if (ws === this.ws && !this.open) { ws.onclose = null; ws.close(); this.lost('timeout'); } }, 9000); Object.assign(this, { held: null, voiced: 0, replying: false, drop: false, partial: '' }); clearTimeout(this.nudge); if (this.model && !studio(this.voice)) this.voice = STUDIO[0].id;
    // A fresh session knows nothing of the talk so far, a resumed one does.
    const past = this.handle || !this.turns.length ? '' : '\nTHE CALL DROPPED FOR A MOMENT. GO ON FROM HERE, do not greet again:\n' + this.turns.slice(-10).map(t => (t.role === 'user' ? 'Student: ' : 'You: ') + t.content).join('\n');
    ws.onopen = () => this.send({ setup: { model: 'models/' + LIVE_MODELS[this.model], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { ...(/3\.1/.test(LIVE_MODELS[this.model]) ? {} : { languageCode: 'en-GB' }), voiceConfig: studio(this.voice) ? { prebuiltVoiceConfig: { voiceName: this.voice } } : { voice: this.voice } } }, systemInstruction: { parts: [{ text: this.system + past }] }, tools: [{ googleSearch: {} }], realtimeInputConfig: { automaticActivityDetection: { endOfSpeechSensitivity: 'END_SENSITIVITY_LOW', prefixPaddingMs: 200, silenceDurationMs: (WAIT[this.how] || WAIT.calm)[2] + 400 } }, inputAudioTranscription: {}, outputAudioTranscription: {}, contextWindowCompression: { triggerTokens: 16000, slidingWindow: { targetTokens: 8000 } }, sessionResumption: this.handle ? { handle: this.handle } : {} } });
    ws.onmessage = e => { try { this.take(JSON.parse(typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data))); } catch (x) { console.error(x); } };
    ws.onclose = e => { if (ws === this.ws) this.lost(e.reason || 'closed'); };
  }
  // Reconnect quietly: resume, then start fresh, then try the next model. Only when nothing is left does the call end.
  lost(why) {
    if (this.ended) return; clearTimeout(this.late); const was = this.open; this.open = false;
    if (/api.?key/i.test(why) || ++this.fails > 8) return this.give(why);
    // A library voice this key may not use: forget the library, keep the model.
    if (!was && !studio(this.voice) && !/quota|exhaust|timeout/i.test(why)) { write({ ...read(), off: 1 }); this.voice = STUDIO[0].id; this.handle = null; return this.dial(); }
    if (/quota|exhaust|billing|rate.?limit/i.test(why) || !was && !this.handle) { this.handle = null; if (++this.model >= LIVE_MODELS.length) return this.give(why); }
    else if (!was) this.handle = null;
    this.dial();
  }
  give(why) { this.stop(); this.on.end?.(why); }
  take(m) {
    if (m.setupComplete) { this.open = true; clearTimeout(this.late); this.on.state?.('listening'); if (!this.handle && !this.greeted) { this.greeted = true; this.send({ realtimeInput: { text: this.hello || '(The student has just joined the call. Greet them by name in one short sentence and ask what is on their mind.)' } }); } }
    if (m.sessionResumptionUpdate?.resumable) this.handle = m.sessionResumptionUpdate.newHandle;
    if (m.goAway && this.handle) { const old = this.ws; this.dial(); old.close(); }
    const c = m.serverContent; if (!c) return;
    if (c.interrupted) { this.silence(); this.replying = this.drop = false; }
    if (c.interimInputTranscription?.text) this.partial = ' ' + c.interimInputTranscription.text;
    if (c.inputTranscription?.text) this.partial = '', this.add('user', c.inputTranscription.text);
    if (c.outputTranscription?.text && !this.drop) this.add('assistant', c.outputTranscription.text);
    for (const p of c.modelTurn?.parts || []) if (p.inlineData?.data) { this.replying = true; clearTimeout(this.nudge); if (!this.drop) this.sound(p.inlineData.data); }
    if (c.turnComplete) { this.fails = 0; this.replying = this.drop = false; if (!this.nodes.size) this.ready(); }
  }
  add(role, t) { const l = this.turns.at(-1); if (l?.role === role) l.content += t; else this.turns.push({ role, content: t.trimStart() }); this.on.text?.(this.turns); }
  sound(d) {
    const s = atob(d), n = s.length >> 1, b = this.ctx.createBuffer(1, n, 24000), f = b.getChannelData(0);
    for (let i = 0; i < n; i++) { const v = s.charCodeAt(2 * i) | s.charCodeAt(2 * i + 1) << 8; f[i] = (v > 32767 ? v - 65536 : v) / 32768; }
    const x = this.ctx.createBufferSource(); x.buffer = b; x.connect(this.out);
    this.next = Math.max(this.next, this.ctx.currentTime + .02); x.start(this.next); this.next += b.duration;
    this.nodes.add(x); this.on.state?.('speaking'); x.onended = () => { this.nodes.delete(x); if (!this.nodes.size && !this.ended && !this.replying) this.ready(); };
  }
  // Arthur has finished: the ear opens fully again, so even a quiet voice is heard.
  ready() { if (this.held && Date.now() - this.ended1 > 400) { this.held = null; this.still = 0; } this.on.state?.('listening'); }
  silence() { for (const x of this.nodes) try { x.stop(); } catch { } this.nodes.clear(); this.next = 0; }
  level() { if (!this.out) return 0; const a = new Uint8Array(this.out.fftSize); this.out.getByteTimeDomainData(a); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 60); }
  say(t) { this.add('user', t); this.send({ realtimeInput: { text: t } }); }
  hear() { if (!this.ear) return 0; const a = new Uint8Array(this.ear.fftSize); this.ear.getByteTimeDomainData(a); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 50); }
  stop() { if (this.ended) return; this.ended = true; clearTimeout(this.late); clearTimeout(this.nudge); this.silence(); this.mic?.getTracks().forEach(t => t.stop()); this.ws?.close(1000); this.ctx?.close(); }
}
// One sentence in a chosen voice, without the microphone.
let trial = null;
export function tryVoice(key, voice) {
  trial?.stop(); return new Promise(ok => { const l = trial = new Live({ key, voice, system: 'You are a soft-spoken Englishman. Say exactly the line you are given, naturally and warmly, in an unmistakably British accent, and nothing else.', hello: "Say: Hello, I'm Arthur. Lovely to meet you. So, tell me, how has your day been?", on: { state: s => { if (s === 'speaking') l.heard1 = true; else if (s === 'listening' && l.heard1) { l.stop(); ok(true); } }, end: () => ok(false) } }); l.start({ mic: false }).catch(() => ok(false)); setTimeout(() => { l.stop(); ok(!!l.heard1); }, 20000); });
}
