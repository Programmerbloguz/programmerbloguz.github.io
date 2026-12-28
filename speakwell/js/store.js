// Local first: every change is saved on the device at once, then synced when an account is there.
// Remote is an adapter: { pull(): {key: {v, t}}, push(key, v, t) }.
const K = 'speakwell:', KEYS = ['done', 'ans', 'srs', 'err', 'talk', 'wr', 'gen', 'set', 'lab'];
const blank = { done: {}, ans: {}, srs: {}, err: [], talk: [], wr: {}, gen: {}, set: {}, lab: {} };
export const S = structuredClone(blank), T = {};
let remote = null; const timers = {}, subs = new Set();
export const onSync = f => (subs.add(f), () => subs.delete(f));
const tell = s => subs.forEach(f => f(s));
for (const k of KEYS) try { const r = JSON.parse(localStorage.getItem(K + k)); if (r) { S[k] = r.v; T[k] = r.t; } } catch { }
const local = k => { try { localStorage.setItem(K + k, JSON.stringify({ v: S[k], t: T[k] })); } catch { } };
export function save(k) {
  T[k] = Date.now(); local(k);
  if (remote) { clearTimeout(timers[k]); timers[k] = setTimeout(() => send(k), 1200); }
}
async function send(k) {
  try { await remote.push(k, S[k], T[k]); tell('ok'); } catch { tell('error'); }
}
// Marks keep a signed time (negative = unticked), so two devices merge without losing a day.
const mergeDone = (a, b) => { const o = structuredClone(a); for (const d in b) { o[d] ??= {}; for (const t in b[d]) if (Math.abs(b[d][t]) > Math.abs(o[d][t] || 0)) o[d][t] = b[d][t]; } return o; };
const mergeSrs = (a, b) => { const o = { ...a }; for (const w in b) if (!o[w] || b[w].t > o[w].t) o[w] = b[w]; return o; };
const mergeList = (a, b) => { const m = new Map([...b, ...a].map(x => [x.id, x])); return [...m.values()].sort((x, y) => x.id - y.id); };
const mergeMap = (a, b, newer) => newer ? { ...a, ...b } : { ...b, ...a };
export async function connect(r) {
  remote = r; if (!r) return;
  let got; try { got = await r.pull(); } catch { tell('error'); return; }
  for (const k of KEYS) {
    const g = got[k]; if (!g) { if (T[k]) send(k); continue; }
    const before = JSON.stringify(S[k]), newer = g.t > (T[k] || 0);
    S[k] = k === 'done' ? mergeDone(S.done, g.v) : k === 'srs' ? mergeSrs(S.srs, g.v) : Array.isArray(blank[k]) ? mergeList(S[k], g.v) : mergeMap(S[k], g.v, newer);
    T[k] = Math.max(g.t, T[k] || 0);
    if (JSON.stringify(S[k]) !== before) local(k);
    if (JSON.stringify(S[k]) !== JSON.stringify(g.v)) send(k);
  }
  tell('ok');
}
export const isDone = (d, t) => (S.done[d]?.[t] || 0) > 0;
export function mark(d, t, on = true) { (S.done[d] ??= {})[t] = on ? Date.now() : -Date.now(); save('done'); }
export const addErrors = (list, day) => { for (const e of list) if (e?.bad && e?.good && !S.err.some(x => x.bad === e.bad)) S.err.push({ id: Date.now() + Math.random(), bad: String(e.bad), good: String(e.good), why: String(e.why || ''), day }); S.err = S.err.slice(-300); save('err'); };
export const wipe = () => { for (const k of KEYS) { S[k] = structuredClone(blank[k]); delete T[k]; try { localStorage.removeItem(K + k); } catch { } } };
export const dump = () => JSON.stringify({ app: 'speakwell', S, T });
export function restore(text) {
  const o = JSON.parse(text); if (o?.app !== 'speakwell' || typeof o.S !== 'object') throw Error('format');
  for (const k of KEYS) if (o.S[k] && Array.isArray(o.S[k]) === Array.isArray(blank[k])) { S[k] = o.S[k]; save(k); }
}
