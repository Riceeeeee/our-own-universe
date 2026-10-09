# Cleanup love notes

Deploy this function with Supabase's default JWT verification and schedule it to
run hourly. It removes both the PNG in the private `love_notes` bucket and the
corresponding database row after the note's `expires_at` time.

Recommended schedule: `0 * * * *`. The checked-in migration installs this
schedule through `pg_cron` and `pg_net`. Before applying that migration, save
the project's public legacy anon JWT in Supabase Vault under the name
`love_notes_cleanup_anon_key`. The cron request reads that encrypted value only
when it builds the authenticated request.

The endpoint accepts no deletion target from callers; it always computes
expired rows itself and uses `SUPABASE_SERVICE_ROLE_KEY` internally.
