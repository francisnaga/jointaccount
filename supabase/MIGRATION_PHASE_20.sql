-- ==========================================================
-- PHASE 20 SECURITY & ROBUSTNESS MIGRATION PATCH
-- ==========================================================
-- This script safely applies all security fixes and robustness 
-- constraints to an EXISTING database without data loss.

-- 1. Create or Replace Helper Functions (Idempotent)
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

-- 2. Upgrade Table Constraints (Robustness)
-- Profiles: Ensure cascading delete from auth.users
alter table public.profiles 
  drop constraint if exists profiles_id_fkey,
  add constraint profiles_id_fkey 
    foreign key (id) references auth.users(id) on delete cascade;

-- Wallets: Ensure cascading delete when creator profile is gone
alter table public.wallets 
  drop constraint if exists wallets_created_by_fkey,
  add constraint wallets_created_by_fkey 
    foreign key (created_by) references public.profiles(id) on delete cascade;

-- Transactions: Prevent negative amounts
alter table public.transactions
  drop constraint if exists transactions_amount_check,
  add constraint transactions_amount_check check (amount >= 0);

-- 3. Update Balance View (Security Invoker)
drop view if exists public.wallet_balance_view;
create view public.wallet_balance_view with (security_invoker = true) as
select 
  w.id as wallet_id,
  w.name as wallet_name,
  coalesce(sum(case when t.type = 'credit' then t.amount else -t.amount end), 0) as balance
from public.wallets w
left join public.transactions t on w.id = t.wallet_id and t.status = 'completed'
where public.check_if_member(w.id)
group by w.id;

-- 4. Refresh RLS Policies (Privacy & Scoping Fix)
-- Profiles
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
drop policy if exists "Profiles are viewable by owner or admin" on public.profiles;
create policy "Profiles are viewable by owner or admin" 
on public.profiles for select 
using ( auth.uid() = id or public.is_admin() );

-- Wallets
drop policy if exists "Viewers can view assigned wallets" on public.wallets;
create policy "Viewers can view assigned wallets"
on public.wallets for select
using ( public.check_if_member(id) );

-- Wallet Members
drop policy if exists "Viewers can view members of their wallets" on public.wallet_members;
create policy "Viewers can view members of their wallets"
on public.wallet_members for select
using ( public.check_if_member(wallet_id) );

-- Transactions
drop policy if exists "Viewers can view transactions of their wallets" on public.transactions;
create policy "Viewers can view transactions of their wallets"
on public.transactions for select
using ( public.check_if_member(wallet_id) );

-- ==========================================================
-- END OF MIGRATION
-- ==========================================================
