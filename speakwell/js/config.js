// Public values only. Fill SUPABASE_* to switch on accounts, sync and push reminders.
export const SUPABASE_URL = 'https://azjwaoulgnqbvvoeclhe.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_AvIFYcfPhp2jj_HYnNY0XA_EzMyBGsL';      // publishable (anon) key, safe in the browser because of row level security
export const VAPID_PUBLIC = 'BOtKELASuih_9jbXrKQ7hG8YP-KPAisOMcSMj6iTxh3Bc-OylZHAUlkm_B2JVx3-fJlnqd8tCp1WK2XucvjIXao';
// Every model has its own free quota: when one is used up, the next one takes over.
export const LIVE_MODELS = ['gemini-4-live', 'gemini-3.8-live', 'gemini-3.1-flash-live-preview'];
const FLASH = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3-flash-preview'];                 // strongest, 20 answers a day each
const QUICK = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemma-4-31b-it', 'gemma-4-26b-a4b-it']; // 500, 500, 14 400 and 14 400 a day
export const TALK_MODELS = [...QUICK, ...FLASH], STUDY_MODELS = [...FLASH, ...QUICK];
export const LIVE_VOICE = 'Charon';
export const IN_CLAUDE = !!window.claude?.use;

export const ABOUT = '';               // a starting text for "about me"; each learner edits it in the profile
