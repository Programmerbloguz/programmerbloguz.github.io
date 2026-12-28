import { VAPID_PUBLIC, IN_CLAUDE } from './config.js';
import { START, TOTAL } from '../data/plan.js';
import { dateOf, today } from './util.js';
import * as auth from './auth.js';
export const TEXTS = ["Poyezd jo'nayapti. Bugungi vazifalaringiz kutmoqda.", "Artur choy damlab qo'ydi. 15 daqiqa gaplashasizmi?", "Kechki bekat: qolgan vazifani tugating.", "Bitta so'z ham taraqqiyot. Kirib bir ko'ring."];
// from "08:00" to "22:00" every n hours
export const times = r => { const m = t => { const [h, x] = t.split(':').map(Number); return h * 60 + x; }, o = []; for (let t = m(r.from); t <= m(r.to) && o.length < 12; t += r.every * 60) o.push(`${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`); return o; };
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const pushReady = () => !IN_CLAUDE && auth.enabled && !!VAPID_PUBLIC && 'serviceWorker' in navigator && 'PushManager' in window;
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
export async function pushOn(r) {
  if (await Notification.requestPermission() !== 'granted') throw Error("Telefon ruxsat bermadi. iPhone sozlamalarida Speakwell bildirishnomalarini yoqing.");
  const reg = await navigator.serviceWorker.ready;
  const s = (await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(VAPID_PUBLIC) })).toJSON();
  await auth.rest('push_subs?on_conflict=endpoint', { user_id: auth.user().id, endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, times: times(r) }, { headers: { prefer: 'resolution=merge-duplicates,return=minimal' } });
}
export async function pushOff() { const s = await (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription(); if (!s) return; await auth.rest('push_subs?endpoint=eq.' + encodeURIComponent(s.endpoint), null, { method: 'DELETE' }); await s.unsubscribe(); }
// A calendar file works on every phone, with no server at all.
export function calendar(r) {
  const d = x => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`, first = d(dateOf(today()) < new Date(new Date().toDateString()) ? new Date() : dateOf(today()));
  const ev = times(r).map((t, i) => { const h = t.replace(':', ''); return ['BEGIN:VEVENT', `UID:speakwell-${START}-${h}@speakwell`, `DTSTAMP:${first}T000000Z`, `DTSTART:${first}T${h}00`, 'DURATION:PT15M', `RRULE:FREQ=DAILY;UNTIL=${d(dateOf(TOTAL))}T235959`, 'SUMMARY:Ingliz tili vaqti', `DESCRIPTION:${TEXTS[i % 4].replace(/,/g, '\\,')}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${TEXTS[i % 4].replace(/,/g, '\\,')}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n'); });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Speakwell//UZ', 'X-WR-CALNAME:Speakwell', ...ev, 'END:VCALENDAR', ''].join('\r\n');
}
