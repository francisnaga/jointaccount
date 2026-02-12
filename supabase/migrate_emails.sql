-- SQL Migration: Add email column and backfill data from auth.users
-- Use this if you get "column p.email does not exist" error.

DO $$
BEGIN
    -- 1. Add the email column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'email'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN email text;
    END IF;

    -- 2. Backfill emails from auth.users to public.profiles
    UPDATE public.profiles p
    SET email = u.email
    FROM auth.users u
    WHERE p.id = u.id
    AND p.email IS NULL;

END $$;
