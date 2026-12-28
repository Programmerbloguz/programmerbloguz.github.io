// Arthur's own voice: a British male Piper model running on the device, off the main thread.
import * as ort from './vendor/ort.js';
import { phonemize } from './vendor/phonemizer.js';
const at = p => new URL('../voice/' + p, import.meta.url).href, FILES = ['engine.wasm', 'artur-0.bin', 'artur-1.bin'], SIZE = 46865194;
let ses = null, map = null, got = 0; const dead = new Set();
const db = () => new Promise((ok, no) => { const r = indexedDB.open('artur-voice', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = no; });
const kept = async (k, v) => { try { const d = await db(), t = d.transaction('f', v ? 'readwrite' : 'readonly').objectStore('f'), r = v ? t.put(v, k) : t.get(k); return await new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = no; }); } catch { return null; } };
const bytes = async name => {
  const key = 'v2-' + name, old = await kept(key); if (old) { got += old.byteLength; postMessage({ load: got / SIZE }); return new Uint8Array(old); }
  const r = await fetch(at(name)); if (!r.ok) throw Error(name + ' ' + r.status); const parts = []; let n = 0; if (!r.body) { const b = await r.arrayBuffer(); got += b.byteLength; kept(key, b); return new Uint8Array(b); }
  for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got += value.length; postMessage({ load: Math.min(.99, got / SIZE) }); }
  const all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } kept(key, all.buffer.slice(0)); return all;
};
// The first voice is no longer used: give its space back.
const tidy = async () => { try { const d = await db(), t = d.transaction('f', 'readwrite').objectStore('f'); for (const n of FILES) t.delete('v1-' + n); } catch { } };
async function open() {
  const [w, a, b, m] = await Promise.all([...FILES.map(bytes), fetch(at('map.json')).then(r => r.json())]); map = m;
  const model = new Uint8Array(a.length + b.length); model.set(a); model.set(b, a.length); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = w.buffer; ort.env.logLevel = 'error';
  ses = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); await say('Hello.', 1);
}
// The phonemizer drops punctuation, and punctuation is what gives a sentence its tune, so it is put back piece by piece.
async function ids(text) {
  const out = [1, 0], put = c => { if (map[c] !== undefined) out.push(map[c], 0); }; let first = true;
  for (const m of text.replace(/[“”"*_()[\]]/g, ' ').replace(/’/g, "'").replace(/\s*(?:—|–| - )\s*/g, ', ').replace(/…|\.{3}/g, '…').matchAll(/([^.,!?;:…]+(?:[.,:]\d[^.,!?;:…]*)*)([.,!?;:…]*)/g)) { const t = m[1].trim(); if (!t) continue; if (!first) put(' '); first = false; for (const c of (await phonemize(t, 'en-gb-x-rp')).join(' ').normalize('NFD')) put(c); put(m[2][0] === '…' ? '.' : m[2][0]); }
  if (!/[.!?]\s*$/.test(text)) put('.'); out.push(2); return out;
}
// Nobody says every sentence at one pace: reactions are quick and lively, questions lift, long thoughts take their time.
const manner = t => { const n = t.trim().split(/\s+/).length, q = /\?\s*$/.test(t), e = /!\s*$/.test(t), j = (Math.random() - .5) * .04; return [(n < 5 ? .7 : e ? .72 : q ? .68 : .64), (n < 5 ? 1 : q ? 1.01 : n > 16 ? 1.06 : 1.03) + j, n < 5 ? .7 : .82]; };
async function say(text, rate) {
  const [noise, pace, rhythm] = manner(text), x = await ids(text), r = await ses.run({ input: new ort.Tensor('int64', BigInt64Array.from(x, BigInt), [1, x.length]), input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(x.length)), [1]), scales: new ort.Tensor('float32', Float32Array.of(noise, pace / rate, rhythm), [3]) });
  const a = Float32Array.from(Object.values(r)[0].data); let pk = 0, e = 0, c = 0; for (const v of a) { const m = Math.abs(v); if (m > pk) pk = m; if (m > .02) { e += v * v; c++; } }
  // Every sentence is brought to the same loudness, not the same peak, so the voice does not jump between lines.
  if (pk > .01) { const g = Math.min(.15 / Math.sqrt(e / (c || 1)), .95 / pk); for (let i = 0; i < a.length; i++) a[i] *= g; } return a;
}
const ready = open().then(() => { postMessage({ ready: 1 }); tidy(); }, e => { postMessage({ failed: String(e?.message || e) }); throw e; }); ready.catch(() => { });
let line = Promise.resolve();
onmessage = ({ data: d }) => { if (d.drop) return void dead.add(d.drop); line = line.then(async () => { if (dead.has(d.group)) return postMessage({ id: d.id, gone: 1 }); try { await ready; const t = performance.now(), a = await say(d.text, d.rate || 1); postMessage({ id: d.id, a, ms: performance.now() - t }, [a.buffer]); } catch (e) { postMessage({ id: d.id, bad: String(e) }); } }); };
