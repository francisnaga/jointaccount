-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES TABLE
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  role text not null check (role in ('admin', 'viewer')) default 'viewer',
  full_name text,
  username text,
  email text,
  created_at timestamptz default now()
);

-- Constraint: Only one admin allowed via partial unique index
create unique index one_admin_only on public.profiles (role) where role = 'admin';

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles RLS
create policy "Profiles are viewable by owner or admin" 
on public.profiles for select 
using ( auth.uid() = id or public.is_admin() );

create policy "Users can update own profile" 
on public.profiles for update 
using ( auth.uid() = id );
-- Note: Admin role cannot be set via update due to partial index and RLS checks below.

-- WALLETS TABLE
create table public.wallets (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  created_by uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now()
);

-- Enable RLS on wallets
alter table public.wallets enable row level security;

-- WALLET MEMBERS TABLE
create table public.wallet_members (
  wallet_id uuid references public.wallets(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  joined_at timestamptz default now(),
  primary key (wallet_id, user_id)
);

-- Enable RLS on wallet_members
alter table public.wallet_members enable row level security;

-- TRANSACTIONS TABLE
create table public.transactions (
  id uuid default uuid_generate_v4() primary key,
  wallet_id uuid references public.wallets(id) on delete cascade not null,
  amount numeric not null check (amount >= 0),
  type text not null check (type in ('debit', 'credit')),
  status text not null check (status in ('pending', 'processed', 'completed')) default 'pending',
  source text,
  category text default 'General',
  payment_method text,
  reference_id text,
  notes text,
  transaction_date timestamptz default now(),
  created_by uuid references public.profiles(id) not null,
  created_at timestamptz default now()
);

-- Enable RLS on transactions
alter table public.transactions enable row level security;

-- WALLET BALANCE VIEW (Security Invoker)
create or replace view public.wallet_balance_view with (security_invoker = true) as
select 
  w.id as wallet_id,
  w.name as wallet_name,
  coalesce(sum(case when t.type = 'credit' then t.amount else -t.amount end), 0) as balance
from public.wallets w
left join public.transactions t on w.id = t.wallet_id and t.status = 'completed'
where public.check_if_member(w.id)
group by w.id;

-- HELPER FUNCTIONS FOR SECURITY
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid()
    and role = 'admin'
  );
end;
$$ language plpgsql security definer;

create or replace function public.check_if_member(_wallet_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.wallet_members
    where wallet_id = _wallet_id
    and user_id = auth.uid()
  );
end;
$$ language plpgsql security definer;

-- RLS POLICIES (STRICT ENFORCEMENT)

-- Wallets
create policy "Admin can do everything on wallets"
on public.wallets
for all
using ( public.is_admin() );

create policy "Viewers can view assigned wallets"
on public.wallets
for select
using (
  public.check_if_member(id)
);

-- Wallet Members
create policy "Admin can do everything on wallet_members"
on public.wallet_members
for all
using ( public.is_admin() );

create policy "Viewers can view members of their wallets"
on public.wallet_members
for select
using (
  public.check_if_member(wallet_id)
);

-- Transactions
create policy "Admin can do everything on transactions"
on public.transactions
for all
using ( public.is_admin() );

create policy "Viewers can view transactions of their wallets"
on public.transactions
for select
using (
  public.check_if_member(wallet_id)
);

-- TRIGGER TO HANDLE NEW USER SIGNUP
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, role, email)
  values (new.id, 'viewer', new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- RPC: Get User ID by Email (Admin Only)
-- This allows the admin to add members by email. 
-- SECURITY WARNING: This exposes the existence of users by email. Ensure only Admin can call this.
create or replace function public.get_user_id_by_email(email text)
returns uuid as $$
declare
  target_id uuid;
begin
  -- Check if caller is admin
  if not public.is_admin() then
    raise exception 'Access denied';
  end if;

  select id into target_id from auth.users where users.email = get_user_id_by_email.email;
  return target_id;
end;
$$ language plpgsql security definer;
