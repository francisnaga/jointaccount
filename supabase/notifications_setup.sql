-- Create notifications table
create table public.notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  message text not null,
  type text not null check (type in ('success', 'info', 'alert')),
  is_read boolean default false,
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.notifications enable row level security;

-- Policies
create policy "Users can view own notifications"
on public.notifications for select
using ( auth.uid() = user_id );

create policy "Users can update own notifications"
on public.notifications for update
using ( auth.uid() = user_id );

create policy "System can insert notifications"
on public.notifications for insert
with check ( true );

-- Trigger for when a member is added to a wallet
create or replace function public.notify_on_member_joined()
returns trigger as $$
declare
  wallet_name text;
begin
  select name into wallet_name from public.wallets where id = new.wallet_id;
  
  insert into public.notifications (user_id, title, message, type)
  values (
    new.user_id,
    'Portfolio Access Granted',
    'You have been granted access to ' || wallet_name || '.',
    'info'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_member_joined
  after insert on public.wallet_members
  for each row execute procedure public.notify_on_member_joined();
