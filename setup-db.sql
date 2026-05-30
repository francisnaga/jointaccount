-- Supabase SQL Editor Script for Notifications and Web Push
-- Note: Run this in your Supabase Dashboard SQL Editor (App: vkxmbowuagiqlfmuhgkh)

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_id uuid REFERENCES wallets(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  icon text DEFAULT 'bell',
  created_at timestamptz DEFAULT now(),
  read_by uuid[] DEFAULT '{}'::uuid[]
);

CREATE TABLE push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(endpoint)
);

-- Note on Push Subscriptions: We need a unique constraint on endpoint
-- to avoid duplicates if a user subscribes multiple times on the same device.
