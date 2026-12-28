// Opens an account. The browser checks the form first; this checks it again, so an incomplete phone number can never become an account.
// Public by design (nobody has a session before signing up), limited per address and per hour. Deploy with verify_jwt off.
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const SITES = ["https://programmerbloguz.github.io", "http://localhost:8123"];
// country code -> digits after it
const NEED: Record<string, number> = { "998": 9, "7": 10, "996": 9, "992": 9, "993": 8, "90": 10, "82": 10, "971": 9, "44": 10, "49": 11, "48": 9, "1": 10 };
const phoneOk = (v: string) => {
  const d = v.replace(/\D/g, "");
  return Object.entries(NEED).some(([c, n]) => d.startsWith(c) && d.length === c.length + n && (c !== "998" || /^998[2-9]/.test(d)) && !/^(\d)\1+$/.test(d.slice(c.length)));
};
const recent = new Map<string, number[]>();
Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const head = { "access-control-allow-origin": SITES.includes(origin) ? origin : SITES[0], "access-control-allow-headers": "apikey, authorization, content-type", "access-control-allow-methods": "POST", vary: "origin", "content-type": "application/json" };
  const say = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: head });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: head });
  if (req.method !== "POST") return say(405, { code: "method" });
  const ip = (req.headers.get("x-forwarded-for") ?? "?").split(",")[0], now = Date.now(), list = (recent.get(ip) ?? []).filter((t) => now - t < 36e5);
  if (list.length >= 12) return say(429, { code: "over_request_rate_limit" });
  recent.set(ip, [...list, now]);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return say(400, { code: "body" }); }
  const name = String(b.name ?? "").trim().slice(0, 60), phone = String(b.phone ?? "").trim().slice(0, 24), email = String(b.email ?? "").trim().toLowerCase().slice(0, 200), password = String(b.password ?? "");
  if (!name) return say(422, { code: "bad_name" });
  if (!phoneOk(phone)) return say(422, { code: "bad_phone" });
  if (!/^\S+@\S+\.[a-z]{2,}$/.test(email)) return say(422, { code: "email_address_invalid" });
  if (password.length < 8 || password.length > 72) return say(422, { code: "weak_password" });
  const { error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name, phone } });
  if (error) return say(422, { code: error.code ?? "failed" });
  return say(200, { ok: true });
});
