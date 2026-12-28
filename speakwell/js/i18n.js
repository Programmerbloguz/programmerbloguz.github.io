// The interface is written in Uzbek. This module shows it in English or Russian by translating text as it enters the page.
// Marked content is left alone: English study material (lang=en) and word meanings or names (translate=no).
let now = 'uz', col = 0, dict = null, seen = new WeakMap(), attrs = new WeakMap(), eye = null;
const NUM = /\d+(?:[.,:]\d+)*/g, SKIP = '[lang=en]:not(html),[translate=no],script,style,textarea', ATTR = ['placeholder', 'aria-label', 'title'];
const MON = { yanvar: ['January', 'января'], fevral: ['February', 'февраля'], mart: ['March', 'марта'], aprel: ['April', 'апреля'], may: ['May', 'мая'], iyun: ['June', 'июня'], iyul: ['July', 'июля'], avgust: ['August', 'августа'], sentabr: ['September', 'сентября'], oktabr: ['October', 'октября'], noyabr: ['November', 'ноября'], dekabr: ['December', 'декабря'] };
export const lang = () => now;

const plural = (n, f) => { if (f.length < 3) return f[n === 1 ? 0 : 1]; const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? f[0] : a > 1 && a < 5 && (b < 12 || b > 14) ? f[1] : f[2]; };
// "#" takes the numbers in order, "#2" a chosen one; {день|дня|дней} agrees with the number before it.
function fill(t, nums) {
  let i = 0, last = 0;
  return t.replace(/#(\d?)|\{([^}]+)\}/g, (_, k, f) => { if (f) return plural(last, f.split('|')); const v = nums[k ? k - 1 : i++] ?? ''; last = parseFloat(v); return now === 'en' ? v.replace(/^(\d+),(\d)$/, '$1.$2') : v; });
}
function exact(s) {
  if (!s) return;
  const nums = s.match(NUM) || [], k = s.replace(NUM, '#'), low = k[0].toLowerCase() + k.slice(1), up = k[0].toUpperCase() + k.slice(1);
  let r = dict.get(k); if (r !== undefined) return fill(r, nums);
  if ((r = dict.get(k === low ? up : low)) !== undefined) { r = fill(r, nums); return (k === low ? r[0].toLowerCase() : r[0].toUpperCase()) + r.slice(1); }
  const d = s.match(/^(\d+)-([a-z]+)$/); if (d && MON[d[2]]) return `${d[1]} ${MON[d[2]][col]}`;
  const e = s.match(/^(.*[^.!?:…])([.!?:…])$/); if (e) { const x = exact(e[1]); if (x !== undefined) return x + e[2]; }
}
export function t(s) {
  if (!dict || !/[a-z]/i.test(s)) return s;
  const [, a, m, z] = s.match(/^(\s*)([^]*?)(\s*)$/), k = m.replace(/\s+/g, ' '), x = exact(k); if (x !== undefined) return a + x + z;
  const p = k.split(/(, |\. |\? |: | – |; )/); let hit = 0, o = '';
  // The longest known run of clauses wins, so a sentence with commas is found before its pieces.
  for (let i = 0; i < p.length;) {
    let r, j = p.length - 1; for (; j >= i; j -= 2) if ((r = clause(p.slice(i, j + 1).join(''))) !== undefined) break;
    if (r === undefined) { r = joined(p[i]); j = i; } if (r !== undefined) hit++; o += (r ?? p[i]) + (p[j + 1] || ''); i = j + 2;
  }
  return hit ? a + o + z : s;
}
// Splitting takes the full stop away from a sentence, so it is also looked up with one.
const clause = s => { let r; if (!s) return; if ((r = exact(s)) !== undefined) return r; for (const e of '.?:') if ((r = exact(s + e)) !== undefined && r.endsWith(e)) return r.slice(0, -1); };
// Grammar terms joined by an Uzbek "and" or "or": "Past Simple va Past Continuous".
const joined = s => / (va|yoki) /.test(s) && !/[og]'|q(?!u)|\w(lar|ning|dan|da|ga|gan|adi|moq)\b/i.test(s) ? s.replace(/ va /g, col ? ' и ' : ' and ').replace(/ yoki /g, col ? ' или ' : ' or ') : undefined;

function text(n) {
  const was = seen.get(n), src = was && was.out === n.data ? was.src : n.data; if (!src.trim() || n.parentElement?.closest(SKIP)) return;
  const out = now === 'uz' ? src : t(src); seen.set(n, { src, out }); if (n.data !== out) n.data = out;
}
function label(e) {
  if (e.closest('[translate=no]')) return;
  for (const a of ATTR) { const v = e.getAttribute(a); if (!v) continue; const m = attrs.get(e) || {}, src = m[a]?.out === v ? m[a].src : v, out = now === 'uz' ? src : t(src); m[a] = { src, out }; attrs.set(e, m); if (v !== out) e.setAttribute(a, out); }
}
function walk(root) {
  if (root.nodeType === 3) return text(root); if (root.nodeType !== 1) return; label(root);
  const w = document.createTreeWalker(root, 5); let n; while (n = w.nextNode()) n.nodeType === 3 ? text(n) : label(n);
}
const OPT = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR };
function watch() {
  eye ??= new MutationObserver(list => { for (const m of list) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else label(m.target); eye.takeRecords(); });
  eye.disconnect(); if (now !== 'uz') eye.observe(document.body, OPT);
}
export async function use(l) {
  document.documentElement.lang = l; if (l === now) return;
  let d = null; if (l !== 'uz') {
    const { default: raw } = await import('../data/i18n.js'); col = l === 'en' ? 0 : 1; d = new Map();
    for (const row of raw.split('\n')) { const c = row.split('|'), v = split(row); if (c.length > 2) d.set(v[0], v[col + 1].trim()); }
  }
  dict = d; now = l; eye?.disconnect(); walk(document.body); watch();
}
// Fields are divided by "|", except inside {…}.
const split = r => { const o = ['']; let deep = 0; for (const c of r) { if (c === '{') deep++; if (c === '}') deep--; if (c === '|' && !deep) o.push(''); else o[o.length - 1] += c; } return o; };
