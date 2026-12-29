-- MK GYM database schema. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 role text not null default 'member' check(role in ('owner','staff','member')),
 created_at timestamptz not null default now()
);
create table if not exists public.members(
 id uuid primary key default gen_random_uuid(),
 auth_user_id uuid unique references auth.users(id) on delete set null,
 full_name text not null, phone text not null, place text,
 plan_name text, plan_amount numeric(12,2) not null default 0,
 paid_amount numeric(12,2) not null default 0, due_amount numeric(12,2) not null default 0,
 join_date date not null default current_date, expiry_date date,
 status text not null default 'active' check(status in ('active','paused','expired','removed')),
 created_at timestamptz not null default now()
);
create table if not exists public.payments(
 id uuid primary key default gen_random_uuid(), member_id uuid not null references public.members(id) on delete cascade,
 amount numeric(12,2) not null check(amount>0), payment_method text, note text,
 paid_at timestamptz not null default now(), created_by uuid references auth.users(id)
);
create table if not exists public.attendance(
 id uuid primary key default gen_random_uuid(), member_id uuid not null references public.members(id) on delete cascade,
 check_in timestamptz not null default now(), check_out timestamptz, recorded_by uuid references auth.users(id)
);
create table if not exists public.inventory(
 id uuid primary key default gen_random_uuid(), item_name text not null, category text not null default 'Other',
 quantity numeric(12,3) not null default 0, unit text not null default 'pcs',
 buy_price numeric(12,2) not null default 0, sell_price numeric(12,2) not null default 0,
 low_stock_at numeric(12,3) not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.inventory_movements(
 id uuid primary key default gen_random_uuid(), inventory_id uuid not null references public.inventory(id) on delete cascade,
 movement_type text not null check(movement_type in ('in','out')), quantity numeric(12,3) not null check(quantity>0),
 unit_cost numeric(12,2) not null default 0, note text, created_at timestamptz not null default now(),
 created_by uuid references auth.users(id)
);
create table if not exists public.consumption(
 id uuid primary key default gen_random_uuid(), member_id uuid not null references public.members(id) on delete cascade,
 inventory_id uuid references public.inventory(id) on delete set null, item_name text not null,
 quantity numeric(12,3) not null check(quantity>0), unit text not null, amount numeric(12,2) not null default 0,
 consumed_at timestamptz not null default now(), recorded_by uuid references auth.users(id)
);
create table if not exists public.services(
 id uuid primary key default gen_random_uuid(), name text not null, description text not null default '',
 category text not null default 'Service', price numeric(12,2), active boolean not null default true,
 sort_order integer not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.settings(
 key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
insert into public.settings(key,value) values
 ('membership_plans','[{"name":"1 Month","price":450},{"name":"3 Months","price":1200},{"name":"6 Months","price":2100},{"name":"1 Year","price":4800},{"name":"3 Months Transformation","price":2000},{"name":"6 Months Transformation","price":4000}]'::jsonb)
on conflict(key) do nothing;

create or replace function public.current_role() returns text
language sql stable security definer set search_path=public
as $$ select role from public.profiles where id=auth.uid() $$;
create or replace function public.is_gym_staff() returns boolean
language sql stable security definer set search_path=public
as $$ select coalesce(public.current_role() in ('owner','staff'),false) $$;

-- Stock movement function: validates available stock and updates inventory atomically.
create or replace function public.move_inventory(p_inventory_id uuid,p_type text,p_quantity numeric,p_unit_cost numeric default 0,p_note text default null)
returns void language plpgsql security definer set search_path=public
as $$
declare current_qty numeric;
begin
 if not public.is_gym_staff() then raise exception 'Not authorised'; end if;
 if p_quantity<=0 or p_type not in ('in','out') then raise exception 'Invalid movement'; end if;
 select quantity into current_qty from public.inventory where id=p_inventory_id for update;
 if current_qty is null then raise exception 'Item not found'; end if;
 if p_type='out' and current_qty<p_quantity then raise exception 'Insufficient stock'; end if;
 update public.inventory set quantity=case when p_type='in' then quantity+p_quantity else quantity-p_quantity end where id=p_inventory_id;
 insert into public.inventory_movements(inventory_id,movement_type,quantity,unit_cost,note,created_by)
 values(p_inventory_id,p_type,p_quantity,coalesce(p_unit_cost,0),p_note,auth.uid());
end $$;

alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.payments enable row level security;
alter table public.attendance enable row level security;
alter table public.inventory enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.consumption enable row level security;
alter table public.services enable row level security;
alter table public.settings enable row level security;

create policy "profiles own or staff read" on public.profiles for select using(id=auth.uid() or public.is_gym_staff());
create policy "staff manage profiles" on public.profiles for all using(public.is_gym_staff()) with check(public.is_gym_staff());

create policy "members own or staff read" on public.members for select using(auth_user_id=auth.uid() or public.is_gym_staff());
create policy "staff insert members" on public.members for insert with check(public.is_gym_staff());
create policy "staff update members" on public.members for update using(public.is_gym_staff()) with check(public.is_gym_staff());
create policy "staff delete members" on public.members for delete using(public.is_gym_staff());

create policy "payments own or staff read" on public.payments for select using(exists(select 1 from public.members m where m.id=member_id and m.auth_user_id=auth.uid()) or public.is_gym_staff());
create policy "staff manage payments" on public.payments for all using(public.is_gym_staff()) with check(public.is_gym_staff());
create policy "attendance own or staff read" on public.attendance for select using(exists(select 1 from public.members m where m.id=member_id and m.auth_user_id=auth.uid()) or public.is_gym_staff());
create policy "staff manage attendance" on public.attendance for all using(public.is_gym_staff()) with check(public.is_gym_staff());

create policy "inventory staff only" on public.inventory for all using(public.is_gym_staff()) with check(public.is_gym_staff());
create policy "inventory movements staff only" on public.inventory_movements for all using(public.is_gym_staff()) with check(public.is_gym_staff());
create policy "consumption own or staff read" on public.consumption for select using(exists(select 1 from public.members m where m.id=member_id and m.auth_user_id=auth.uid()) or public.is_gym_staff());
create policy "staff manage consumption" on public.consumption for all using(public.is_gym_staff()) with check(public.is_gym_staff());

create policy "public reads active services" on public.services for select using(active=true or public.is_gym_staff());
create policy "staff manage services" on public.services for all using(public.is_gym_staff()) with check(public.is_gym_staff());
create policy "public reads public settings" on public.settings for select using(key='membership_plans');
create policy "staff manage settings" on public.settings for all using(public.is_gym_staff()) with check(public.is_gym_staff());

-- Create first owner using Supabase Auth dashboard, then run:
-- insert into public.profiles(id,role) values ('AUTH_USER_UUID','owner');
-- Link member accounts after phone OTP verification:
-- update public.members set auth_user_id='AUTH_USER_UUID' where id='MEMBER_ROW_UUID';
-- Never put the service_role key in browser/Vercel NEXT_PUBLIC variables.
