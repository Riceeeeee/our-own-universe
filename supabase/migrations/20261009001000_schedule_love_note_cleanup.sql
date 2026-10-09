create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

do $$
declare
  existing_job_id bigint;
begin
  select jobid
  into existing_job_id
  from cron.job
  where jobname = 'cleanup-love-notes-hourly';

  if existing_job_id is not null then
    perform cron.unschedule(existing_job_id);
  end if;
end
$$;

select cron.schedule(
  'cleanup-love-notes-hourly',
  '0 * * * *',
  $$
    select net.http_post(
      url := 'https://xapkuolecixkjmzwcope.supabase.co/functions/v1/cleanup-love-notes',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (
          select decrypted_secret
          from vault.decrypted_secrets
          where name = 'love_notes_cleanup_anon_key'
          limit 1
        )
      ),
      body := '{}'::jsonb
    );
  $$
);
