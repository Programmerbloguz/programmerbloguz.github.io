// Public values only. Fill SUPABASE_* to switch on accounts, sync and push reminders.
export const SUPABASE_URL = 'https://azjwaoulgnqbvvoeclhe.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_AvIFYcfPhp2jj_HYnNY0XA_EzMyBGsL';      // publishable (anon) key, safe in the browser because of row level security
export const VAPID_PUBLIC = 'BOtKELASuih_9jbXrKQ7hG8YP-KPAisOMcSMj6iTxh3Bc-OylZHAUlkm_B2JVx3-fJlnqd8tCp1WK2XucvjIXao';
export const LIVE_MODEL = 'gemini-4-live';
export const TEXT_MODEL = 'gemini-3.8-flash';
export const LIVE_VOICE = 'Charon';
export const IN_CLAUDE = !!window.claude?.use;

export const ABOUT = '';               // a starting text for "about me"; each learner edits it in the profile
