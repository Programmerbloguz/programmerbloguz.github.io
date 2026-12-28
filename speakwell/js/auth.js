// Accounts: inside Claude the viewer is already signed in; elsewhere Supabase Auth over plain REST.
import { SUPABASE_URL as U, SUPABASE_KEY as A, IN_CLAUDE } from './config.js';
export const enabled = !!U && !IN_CLAUDE;
const K = 'speakwell-session'; let ses = null;
try { ses = JSON.parse(localStorage.getItem(K)); } catch { }
const keep = s => { ses = s; try { s ? localStorage.setItem(K, JSON.stringify(s)) : localStorage.removeItem(K); } catch { } };
export const user = () => ses?.user || null;
const MSG = { invalid_credentials: "Email yoki parol noto'g'ri.", user_already_exists: "Bu email bilan hisob bor. Kirish bo'limini tanlang.", weak_password: "Parol juda oddiy. Kamida 8 belgi, harf va raqam bo'lsin.", email_not_confirmed: "Emailingizga kelgan havolani bosib, hisobni tasdiqlang.", over_email_send_rate_limit: "Hozir juda ko'p xat yuborildi. Birozdan keyin urinib ko'ring.", email_address_invalid: "Email manzili noto'g'ri.", email_exists: "Bu email bilan hisob bor. Kirish bo'limini tanlang.", bad_phone: 'Bunday raqam mavjud emas. Qayta tekshiring.', bad_name: 'Ismingizni yozing.', over_request_rate_limit: "Juda ko'p urinish bo'ldi. Birozdan keyin qayta urinib ko'ring." };
async function call(path, body, { method = 'POST', auth, headers } = {}) {
  const r = await fetch(U + path, { method, headers: { apikey: A, 'content-type': 'application/json', ...(auth ? { authorization: 'Bearer ' + await token() } : {}), ...headers }, body: body && JSON.stringify(body) });
  const t = await r.text(), j = t ? JSON.parse(t) : null;
  if (!r.ok) throw Error(MSG[j?.error_code || j?.code] || "Bajarilmadi. Internetni tekshirib, qayta urinib ko'ring."); return j;
}
const adopt = s => { keep({ access_token: s.access_token, refresh_token: s.refresh_token, exp: Date.now() + (s.expires_in - 60) * 1000, user: { id: s.user.id, email: s.user.email, name: s.user.user_metadata?.name || '' } }); return ses.user; };
let refreshing = null;
async function token() {
  if (!ses) throw Error('Avval hisobga kiring.');
  if (Date.now() < ses.exp) return ses.access_token;
  refreshing ??= call('/auth/v1/token?grant_type=refresh_token', { refresh_token: ses.refresh_token }).then(adopt).finally(() => refreshing = null);
  await refreshing; return ses.access_token;
}
const home = () => location.origin + location.pathname;
// The account is opened by our own function: it checks the phone number and the password again on the server. Then we sign in.
export async function signUp({ name, phone, email, password }) { await call('/functions/v1/signup', { name, phone, email, password }); return signIn(email, password); }
export const signIn = async (email, password) => adopt(await call('/auth/v1/token?grant_type=password', { email, password }));
export const forgot = email => call('/auth/v1/recover?redirect_to=' + encodeURIComponent(home()), { email });
export const newPassword = password => call('/auth/v1/user', { password }, { method: 'PUT', auth: true });
export async function signOut() { try { await call('/auth/v1/logout?scope=local', null, { auth: true }); } catch { } keep(null); }
// Links from confirmation and reset emails return here with the session in the hash.
export async function fromLink() {
  const h = new URLSearchParams(location.hash.slice(1)); if (!h.get('access_token')) return '';
  history.replaceState(null, '', location.pathname);
  ses = { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), exp: Date.now() + 3e6 };
  try { const u = await call('/auth/v1/user', null, { method: 'GET', auth: true }); adopt({ ...ses, expires_in: +h.get('expires_in') || 3600, user: u }); } catch { keep(null); return ''; }
  return h.get('type') || 'signup';
}
export const rest = (path, body, o = {}) => call('/rest/v1/' + path, body, { auth: true, ...o });
export const remote = () => ({
  pull: async () => Object.fromEntries((await rest('app_state?select=key,value,stamp', null, { method: 'GET' })).map(r => [r.key, { v: r.value, t: +r.stamp }])),
  push: (key, value, stamp) => rest('app_state?on_conflict=user_id,key', { user_id: ses.user.id, key, value, stamp }, { headers: { prefer: 'resolution=merge-duplicates,return=minimal' } })
});
// The same contract on top of the artifact's own private storage.
export async function claudeRemote() {
  const [db, me] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !me) return null;
  const id = await me.id(); if (!id) return null; const col = db.collection('data/users/' + id);
  return {
    pull: async () => { const s = await col.get(); if (s.metadata?.fromCache && !s.docs.length) throw Error('offline'); return Object.fromEntries(s.docs.map(d => [d.id, { v: JSON.parse(d.data().json), t: d.data().stamp }])); },
    push: (key, v, stamp) => db.doc('data/users/' + id + '/' + key).set({ json: JSON.stringify(v), stamp })
  };
}
