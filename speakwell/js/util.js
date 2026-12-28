import { START, TOTAL, WEEKS } from '../data/plan.js';
export { TOTAL };
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const norm = s => String(s).toLowerCase().replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/[.,!?\u2026]/g, ' ').replace(/\s+/g, ' ').trim();
export const right = (answers, given) => answers.split('|').some(a => norm(a) === norm(given || ''));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const [Y, M, D] = START.split('-').map(Number);
export const dateOf = n => new Date(Y, M - 1, D + n - 1);
export const dayNumber = (t = new Date()) => Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - dateOf(1)) / 864e5) + 1;
export const today = () => Math.min(TOTAL, Math.max(1, dayNumber()));
export const weekOf = n => Math.ceil(n / 7);
export const planOf = n => { const w = WEEKS[weekOf(n) - 1], d = w.d[(n - 1) % 7]; return { w, d }; };
const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const DAY = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
export const dayName = n => DAY[dateOf(n).getDay()];
export const dateText = (n, d = dateOf(n)) => { return `${d.getDate()}-${MON[d.getMonth()]}`; };
export const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const cap = s => s[0].toUpperCase() + s.slice(1);

// Phonetic spelling as British dictionaries print it: the stress mark stands before the syllable, not before the vowel.
const CON = 'pbtdkɡgfvθðszʃʒhmnŋlrɹwj';
export const ipa = s => String(s || '').replace(/ɹ/g, 'r').replace(/ɐ/g, 'ə').replace(new RegExp(`(^|\\s)([${CON}]+)([ˈˌ])`, 'g'), '$1$3$2').replace(new RegExp(`(tʃ|dʒ|s?[pbtdkɡf][rl]|s[ptkmnlw]|[${CON}])([ˈˌ])`, 'g'), '$2$1');
