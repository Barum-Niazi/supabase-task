create extension if not exists pgcrypto

create table if not exists public.users (
  id         uuid primary key default gen_random_uuid(),
  email      text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.users(id) on delete cascade,
  product_name text not null,
  amount       numeric not null,
  created_at   timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Users can only read own orders"
on public.orders
for select
using (auth.uid() = user_id);

create policy "Users can only insert own orders"
on public.orders
for insert
with check (auth.uid() = user_id);

grant select, insert on table public.orders to authenticated;


revoke all on public.orders from anon;
revoke all on public.orders from authenticated;

SELECT * from auth.users
SELECT * FROM public.users


insert into public.users (id, email)
values ('<your auth user uid>', '<your auth email>')
on conflict (id) do nothing;

select policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where tablename = 'orders';