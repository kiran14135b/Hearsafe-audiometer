-- RUN THIS IN YOUR SUPABASE SQL EDITOR

-- 1. Make screening_id nullable in referrals table
-- This allows creating referrals manually without a digital screening record.
ALTER TABLE public.referrals 
ALTER COLUMN screening_id DROP NOT NULL;

-- 2. Ensure dummy doctors exist
-- The frontend refers to these specific IDs. If they don't exist, creation will fail due to Foreign Key constraint.
INSERT INTO public.ent_doctors (id, name, clinic_name, practice_name) 
VALUES
  ('bb046894-6b95-4eb8-b1af-a4593ce0dc04', 'Dr. Sarah Jenkins', 'HearCare Specialists', 'HearCare Specialists'),
  ('1ba81b0a-7fb6-4ebd-aafa-85d773418546', 'Dr. Michael Chen', 'City Audiology', 'City Audiology'),
  ('d2a1b3c4-e5f6-4a5b-9c8d-7e6f5a4b3c2d', 'Dr. Emily Reed', 'ENT & Audiology Center', 'ENT & Audiology Center'),
  ('f1e2d3c4-b5a6-4a5b-8c7d-6e5f4a3b2c1d', 'Dr. Robert Wilson', 'Elite Hearing Clinic', 'Elite Hearing Clinic'),
  ('a1b2c3d4-e5f6-4a5b-9c8d-0e1f2a3b4c5d', 'Dr. Anita Gupta', 'Global Health ENT', 'Global Health ENT')
ON CONFLICT (id) DO NOTHING;

-- 3. Verify RLS (Permissive for MVP)
-- Ensure all authenticated users can manage referrals during this testing phase.
DROP POLICY IF EXISTS "Enable all access for referrals" ON public.referrals;
CREATE POLICY "Enable all access for referrals" ON public.referrals FOR ALL USING (true) WITH CHECK (true);
