
-- 1. Create a function to check membership safely (Bypasses RLS loop via SECURITY DEFINER)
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

-- 2. Drop the recursive policy
drop policy if exists "Viewers can view members of their wallets" on public.wallet_members;

-- 3. Create the new non-recursive policy using the function
create policy "Viewers can view members of their wallets"
on public.wallet_members
for select
using (
  public.check_if_member(wallet_id)
);
