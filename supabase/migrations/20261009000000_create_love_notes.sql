create table if not exists public.love_notes (
  id bigint primary key generated always as identity,
  sender_name text not null check (sender_name in ('Quang', 'Linh')),
  recipient_name text not null check (recipient_name in ('Quang', 'Linh')),
  storage_path text not null unique,
  caption text check (char_length(caption) <= 240),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '2 days'),
  seen_at timestamptz,
  constraint love_notes_different_people check (sender_name <> recipient_name),
  constraint love_notes_valid_expiry check (expires_at > created_at)
);

create index if not exists love_notes_expires_at_idx
  on public.love_notes (expires_at);

create index if not exists love_notes_recipient_created_at_idx
  on public.love_notes (recipient_name, created_at desc);

alter table public.love_notes enable row level security;

drop policy if exists "read active love notes" on public.love_notes;
create policy "read active love notes"
  on public.love_notes
  for select
  to anon, authenticated
  using (expires_at > now());

drop policy if exists "create love notes" on public.love_notes;
create policy "create love notes"
  on public.love_notes
  for insert
  to anon, authenticated
  with check (
    sender_name in ('Quang', 'Linh')
    and recipient_name in ('Quang', 'Linh')
    and sender_name <> recipient_name
    and expires_at <= now() + interval '2 days 5 minutes'
  );

drop policy if exists "mark love notes seen" on public.love_notes;
create policy "mark love notes seen"
  on public.love_notes
  for update
  to anon, authenticated
  using (expires_at > now())
  with check (expires_at > now());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('love_notes', 'love_notes', false, 5242880, array['image/png'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "read love note images" on storage.objects;
create policy "read love note images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'love_notes');

drop policy if exists "upload love note images" on storage.objects;
create policy "upload love note images"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'love_notes');

drop policy if exists "remove failed love note uploads" on storage.objects;
create policy "remove failed love note uploads"
  on storage.objects
  for delete
  to anon, authenticated
  using (bucket_id = 'love_notes');
