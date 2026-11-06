-- Tạo bảng diary_entries cho tính năng "Nhật ký theo ngày"
create table if not exists public.diary_entries (
  id bigint primary key generated always as identity,
  author_name text not null check (author_name in ('Quang', 'Linh')),
  entry_date date not null default current_date,
  day_number int not null,
  content text not null check (char_length(content) <= 1000),
  mood_tag text,
  reactions jsonb not null default '{"Quang": null, "Linh": null}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index tối ưu sắp xếp theo số ngày và ngày tạo
create index if not exists diary_entries_day_number_idx on public.diary_entries (day_number desc);
create index if not exists diary_entries_created_at_idx on public.diary_entries (created_at desc);

-- Kích hoạt Row Level Security (RLS)
alter table public.diary_entries enable row level security;

-- Policy cho phép đọc và ghi đối với cả anon và authenticated
drop policy if exists "allow all to read diary entries" on public.diary_entries;
create policy "allow all to read diary entries"
  on public.diary_entries for select to anon, authenticated using (true);

drop policy if exists "allow all to insert diary entries" on public.diary_entries;
create policy "allow all to insert diary entries"
  on public.diary_entries for insert to anon, authenticated with check (
    author_name in ('Quang', 'Linh')
  );

drop policy if exists "allow all to update reactions and content" on public.diary_entries;
create policy "allow all to update reactions and content"
  on public.diary_entries for update to anon, authenticated using (true) with check (true);

drop policy if exists "allow all to delete diary entries" on public.diary_entries;
create policy "allow all to delete diary entries"
  on public.diary_entries for delete to anon, authenticated using (true);

-- Bật Realtime Replication cho bảng diary_entries
alter publication supabase_realtime add table diary_entries;

