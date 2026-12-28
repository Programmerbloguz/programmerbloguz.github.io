-- Every five minutes, ask the function to send the reminders that are due.
-- Before running: replace PROJECT_REF. The function makes its own push keys on the first call; then copy vapid_public into js/config.js.
create extension if not exists pg_cron;
create extension if not exists pg_net;
insert into public.server_keys values ('cron_secret', encode(extensions.gen_random_bytes(32), 'hex')), ('app_url', 'https://programmerbloguz.github.io/speakwell/') on conflict do nothing;
select cron.schedule('speakwell-remind', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://PROJECT_REF.supabase.co/functions/v1/remind',
    headers := jsonb_build_object('content-type', 'application/json', 'x-cron-secret', (select value from public.server_keys where name = 'cron_secret')),
    body := '{}'::jsonb)
$$);
