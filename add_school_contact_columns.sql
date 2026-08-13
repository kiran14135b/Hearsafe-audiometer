-- SQL Migration: Add missing contact columns to schools table
-- RUN THIS IN YOUR SUPABASE SQL EDITOR

ALTER TABLE public.schools 
ADD COLUMN IF NOT EXISTS contact_name text,
ADD COLUMN IF NOT EXISTS contact_email text,
ADD COLUMN IF NOT EXISTS contact_phone text;

-- Update RLS policies just in case (though "Enable all access" should cover it)
-- This ensures the new columns are accessible.
COMMENT ON COLUMN public.schools.contact_name IS 'Primary contact person for the school';
COMMENT ON COLUMN public.schools.contact_email IS 'Email address for school administration';
COMMENT ON COLUMN public.schools.contact_phone IS 'Phone number for school administration';
