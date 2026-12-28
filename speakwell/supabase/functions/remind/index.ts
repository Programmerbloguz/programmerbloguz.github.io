// Sends due reminders. Called by pg_cron with a shared secret; deploy with verify_jwt off.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const TEXTS = ["Poyezd jo'nayapti. Bugungi vazifalaringiz kutmoqda.", "Artur choy damlab qo'ydi. 15 daqiqa gaplashasizmi?", "Qolgan bekatlar oz qoldi. Bugunni tugating.", "Bitta so'z ham taraqqiyot. Kirib bir ko'ring."];
Deno.serve(async (req) => {
  const { data: rows, error } = await db.from("server_keys").select("name,value");
  if (error) return new Response("keys", { status: 500 });
  const k = Object.fromEntries(rows.map((r) => [r.name, r.value]));
  if (!k.cron_secret || req.headers.get("x-cron-secret") !== k.cron_secret) return new Response("no", { status: 401 });
  // The push key pair is made here on the first run, so the private half never leaves the project.
  if (!k.vapid_private) {
    const v = webpush.generateVAPIDKeys();
    const { error } = await db.from("server_keys").insert([{ name: "vapid_public", value: v.publicKey }, { name: "vapid_private", value: v.privateKey }]);
    if (error) return new Response("setup", { status: 500 });
    return Response.json({ setup: true });
  }
  webpush.setVapidDetails(k.app_url, k.vapid_public, k.vapid_private);
  const { data: subs } = await db.from("push_subs").select("*");
  let sent = 0;
  await Promise.all((subs ?? []).map(async (s) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: s.tz, hour12: false, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const now = +p.hour * 60 + +p.minute;
    const i = s.times.findIndex((t: string) => { const [h, m] = t.split(":").map(Number), d = now - (h * 60 + m); return d >= 0 && d < 10; });
    if (i < 0) return;
    const mark = `${p.year}-${p.month}-${p.day} ${s.times[i]}`;
    if (s.last_sent === mark) return;
    await db.from("push_subs").update({ last_sent: mark }).eq("endpoint", s.endpoint);
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: "Speakwell", body: TEXTS[i % TEXTS.length] }), { TTL: 3600 });
      sent++;
    } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await db.from("push_subs").delete().eq("endpoint", s.endpoint); else console.error(e.statusCode); }
  }));
  return Response.json({ sent });
});
