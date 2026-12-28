// Real-time voice with Gemini Live: microphone in, native speech out, interruptible.
import { LIVE_MODELS, LIVE_VOICE } from './config.js';
const HOST = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=';
const WORKLET = `registerProcessor('mic', class extends AudioWorkletProcessor {
  constructor() { super(); this.r = sampleRate / 16000; this.p = 0; this.o = []; }
  process([i]) { const c = i[0]; if (!c) return true;
    for (; this.p < c.length; this.p += this.r) this.o.push(c[this.p | 0]);
    this.p -= c.length;
    if (this.o.length >= 640) { const b = new Int16Array(this.o.length); this.o.forEach((v, n) => b[n] = Math.max(-1, Math.min(1, v)) * 32767); this.port.postMessage(b.buffer, [b.buffer]); this.o = []; }
    return true; } });`;
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
export class Live {
  constructor({ key, system, on }) { Object.assign(this, { key, system, on, turns: [], nodes: new Set(), next: 0, handle: null, model: 0, fails: 0, open: false, muted: false }); }
  // Call from a tap: iPhone only unlocks sound inside one.
  async start() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume();
    this.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    this.out = this.ctx.createAnalyser(); this.out.fftSize = 256; this.out.connect(this.ctx.destination);
    const u = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' })); await this.ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u);
    const src = this.ctx.createMediaStreamSource(this.mic), w = new AudioWorkletNode(this.ctx, 'mic', { numberOfOutputs: 0 });
    w.port.onmessage = e => { if (this.open && !this.muted) this.send({ realtimeInput: { audio: { data: b64(e.data), mimeType: 'audio/pcm;rate=16000' } } }); };
    src.connect(w); this.ear = this.ctx.createAnalyser(); this.ear.fftSize = 256; src.connect(this.ear); this.dial();
  }
  send(o) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(o)); }
  dial() {
    const ws = this.ws = new WebSocket(HOST + encodeURIComponent(this.key)); ws.binaryType = 'arraybuffer'; clearTimeout(this.late); this.late = setTimeout(() => { if (ws === this.ws && !this.open) { ws.onclose = null; ws.close(); this.lost('timeout'); } }, 9000);
    // A fresh session knows nothing of the talk so far, a resumed one does.
    const past = this.handle || !this.turns.length ? '' : '\nTHE CALL DROPPED FOR A MOMENT. GO ON FROM HERE, do not greet again:\n' + this.turns.slice(-10).map(t => (t.role === 'user' ? 'Student: ' : 'You: ') + t.content).join('\n');
    ws.onopen = () => this.send({ setup: { model: 'models/' + LIVE_MODELS[this.model], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: LIVE_VOICE } } } }, systemInstruction: { parts: [{ text: this.system + past }] }, tools: [{ googleSearch: {} }], realtimeInputConfig: { automaticActivityDetection: { silenceDurationMs: 550 } }, inputAudioTranscription: {}, outputAudioTranscription: {}, contextWindowCompression: { triggerTokens: 16000, slidingWindow: { targetTokens: 8000 } }, sessionResumption: this.handle ? { handle: this.handle } : {} } });
    ws.onmessage = e => { try { this.take(JSON.parse(typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data))); } catch (x) { console.error(x); } };
    ws.onclose = e => { if (ws === this.ws) this.lost(e.reason || 'closed'); };
  }
  // Reconnect quietly: resume, then start fresh, then try the next model. Only when nothing is left does the call end.
  lost(why) {
    if (this.ended) return; clearTimeout(this.late); const was = this.open; this.open = false;
    if (/api.?key/i.test(why) || ++this.fails > 8) return this.give(why);
    if (/quota|exhaust|billing|rate.?limit/i.test(why) || !was && !this.handle) { this.handle = null; if (++this.model >= LIVE_MODELS.length) return this.give(why); }
    else if (!was) this.handle = null;
    this.dial();
  }
  give(why) { this.stop(); this.on.end?.(why); }
  take(m) {
    if (m.setupComplete) { this.open = true; clearTimeout(this.late); this.on.state?.('listening'); if (!this.handle && !this.greeted) { this.greeted = true; this.send({ realtimeInput: { text: '(The student has just joined the call. Greet them by name in one short sentence and ask what is on their mind.)' } }); } }
    if (m.sessionResumptionUpdate?.resumable) this.handle = m.sessionResumptionUpdate.newHandle;
    if (m.goAway && this.handle) { const old = this.ws; this.dial(); old.close(); }
    const c = m.serverContent; if (!c) return;
    if (c.interrupted) this.silence();
    if (c.inputTranscription?.text) this.add('user', c.inputTranscription.text);
    if (c.outputTranscription?.text) this.add('assistant', c.outputTranscription.text);
    for (const p of c.modelTurn?.parts || []) if (p.inlineData?.data) this.sound(p.inlineData.data);
    if (c.turnComplete) this.fails = 0;
  }
  add(role, t) { const l = this.turns.at(-1); if (l?.role === role) l.content += t; else this.turns.push({ role, content: t.trimStart() }); this.on.text?.(this.turns); }
  sound(d) {
    const s = atob(d), n = s.length >> 1, b = this.ctx.createBuffer(1, n, 24000), f = b.getChannelData(0);
    for (let i = 0; i < n; i++) { const v = s.charCodeAt(2 * i) | s.charCodeAt(2 * i + 1) << 8; f[i] = (v > 32767 ? v - 65536 : v) / 32768; }
    const x = this.ctx.createBufferSource(); x.buffer = b; x.connect(this.out);
    this.next = Math.max(this.next, this.ctx.currentTime + .02); x.start(this.next); this.next += b.duration;
    this.nodes.add(x); this.on.state?.('speaking'); x.onended = () => { this.nodes.delete(x); if (!this.nodes.size && !this.ended) this.on.state?.('listening'); };
  }
  silence() { for (const x of this.nodes) try { x.stop(); } catch { } this.nodes.clear(); this.next = 0; }
  level() { if (!this.out) return 0; const a = new Uint8Array(this.out.fftSize); this.out.getByteTimeDomainData(a); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 60); }
  say(t) { this.add('user', t); this.send({ realtimeInput: { text: t } }); }
  hear() { if (!this.ear) return 0; const a = new Uint8Array(this.ear.fftSize); this.ear.getByteTimeDomainData(a); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 50); }
  stop() { if (this.ended) return; this.ended = true; clearTimeout(this.late); this.silence(); this.mic?.getTracks().forEach(t => t.stop()); this.ws?.close(1000); this.ctx?.close(); }
}
