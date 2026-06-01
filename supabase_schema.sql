-- Sowers Sports Club 練習レビューアプリ用 Supabase SQL
-- Supabase Dashboard > SQL Editor で実行してください。

create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  practice_date date not null,
  sport text not null,
  child_name text,
  parent_name text,
  fun int not null check (fun between 1 and 5),
  understandable int not null check (understandable between 1 and 5),
  staff int not null check (staff between 1 and 5),
  safety int not null check (safety between 1 and 5),
  again int not null check (again between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Anyone can submit reviews" on public.reviews;
create policy "Anyone can submit reviews"
on public.reviews
for insert
to anon, authenticated
with check (true);

drop policy if exists "Only admins can read reviews" on public.reviews;
create policy "Only admins can read reviews"
on public.reviews
for select
to authenticated
using (public.is_admin());

-- 管理者登録手順：
-- 1. Supabase Dashboard > Authentication > Users で管理者ユーザーを作成
-- 2. 作成したユーザーの UUID をコピー
-- 3. 下の xxxxx をUUIDに置き換えて実行
-- insert into public.admin_users (user_id) values ('xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx');
