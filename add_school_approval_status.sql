-- Add is_approved column to schools table
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT FALSE;

-- Automatically approve existing active schools
UPDATE public.schools SET is_approved = TRUE WHERE is_active = TRUE;

-- Ensure dummy school is approved
UPDATE public.schools SET is_approved = TRUE WHERE id = 'd1ba280f-90db-4927-8178-5d43ef19ec6b';
