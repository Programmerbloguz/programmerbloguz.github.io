# Speakwell

122 kunlik ingliz tili kursi va ovozli ustoz Artur. Framework va yig'ish bosqichi yo'q: oddiy ES modullar.

| Papka | Nima |
|---|---|
| `data/` | reja, darslar, matnlar, 36 mavzuli so'z banki, kutubxona, videolar |
| `data/dict.json`, `js/dict.js` | internetsiz lug'at |
| `data/i18n.js`, `js/i18n.js` | ingliz va rus tillari: sahifadagi yozuv DOM darajasida tarjima qilinadi |
| `voice/`, `js/voice.js`, `js/voice-worker.js` | Arturning ovozi, brauzerning o'zida ishlaydi |
| `js/me.js`, `js/library.js`, `js/train.js` | kirish va profil, kutubxona, jonli poyezd |
| `js/app.js` | sahifalar va yo'nalishlar |
| `js/store.js` | qurilmada saqlash va sinxronlash |
| `js/ai.js`, `js/live.js` | Artur: matnli suhbat va Gemini Live jonli ovoz |
| `js/talk.js` | bitta tugmali suhbat, subtitr, tahlil |
| `js/lab.js`, `data/lab.js` | ko'nikma mashqlari va insho |
| `js/living.js` | jonli rasmlar: chuqurlik xaritasi bilan WebGL |
| `js/world.js`, `js/play.js`, `data/games.js` | sakkizta 3D o'yin (three.js, faqat o'yin ochilganda yuklanadi) |
| `js/games.js` | so'z o'yinlari, oraliqli takrorlash |
| `js/auth.js`, `js/remind.js` | Supabase hisob, eslatmalar |
| `js/phone.js` | telefon raqami: davlat kodi va to'liqlik tekshiruvi |
| `js/sound.js` | eslatma ohanglari va javob tovushlari (WebAudio) |
| `supabase/` | jadvallar, RLS, `remind` (eslatma) va `signup` (ro'yxatdan o'tish) funksiyalari |

Lokal: `npx serve .`. Supabase: ikkala migratsiya, `remind` va `signup` funksiyalari (verify_jwt o'chiq), `server_keys` ga `cron_secret`, `vapid_public`, `vapid_private`, `app_url`, keyin `js/config.js`.
Tayyor matnlar ovozi Kokoro-82M (Apache 2.0) modelida yaratilgan. Arturning jonli ovozi: Piper `en_GB-miro` (OpenVoiceOS), CC BY-NC-SA 4.0, faqat notijorat foydalanish uchun, `voice/LICENSE.txt`. Rasmlar sun'iy intellektda shu loyiha uchun yaratilgan. 1–14-kun matnlari tayyor, 15-kundan boshlab darsni Artur o'quvchining xatolari asosida yozadi. Videolar BBC Learning English va TED-Ed kanallariniki, har kunning mavzusiga qarab tanlangan. three.js MIT litsenziyasida, `js/vendor/three.LICENSE`.
