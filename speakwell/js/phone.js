// Phone numbers: a country code, then exactly as many digits as that country uses, grouped the way people read them.
export const CODES = [['998', 'UZ', [2, 3, 2, 2]], ['7', 'RU/KZ', [3, 3, 2, 2]], ['996', 'KG', [3, 3, 3]], ['992', 'TJ', [2, 3, 2, 2]], ['993', 'TM', [2, 2, 2, 2]], ['90', 'TR', [3, 3, 2, 2]], ['82', 'KR', [2, 4, 4]], ['971', 'AE', [2, 3, 4]], ['44', 'UK', [4, 3, 3]], ['49', 'DE', [3, 4, 4]], ['48', 'PL', [3, 3, 3]], ['1', 'US/CA', [3, 3, 4]]];
const row = c => CODES.find(x => x[0] === c) || CODES[0], sum = a => a.reduce((x, y) => x + y, 0);
export const need = c => sum(row(c)[2]);
export const digits = v => String(v || '').replace(/\D/g, '');
// "+998 90 123 45 67" → ['998', '901234567']; anything unknown is read as an Uzbek number.
export function split(v) {
  const d = digits(v); if (!d) return ['998', '']; const c = CODES.map(x => x[0]).sort((a, b) => b.length - a.length).find(x => d.startsWith(x) && d.length - x.length === need(x));
  return c ? [c, d.slice(c.length)] : ['998', d.slice(0, 9)];
}
export const show = (c, d) => { let i = 0; return row(c)[2].map(n => d.slice(i, i += n)).filter(Boolean).join(' '); };
export const full = (c, d) => `+${c} ${show(c, d)}`;
export const valid = (c, d) => d.length === need(c) && (c !== '998' || /^[2-9]/.test(d)) && !/^(\d)\1+$/.test(d);
export const ok = v => { const d = digits(v), [c, n] = split(v); return d === c + n && valid(c, n); };
