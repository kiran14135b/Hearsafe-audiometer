-- 1. Add health_worker_id to referrals table to support manual referrals tracking
ALTER TABLE public.referrals ADD COLUMN IF NOT EXISTS health_worker_id uuid REFERENCES public.profiles(id);

-- 2. Ensure RLS policies are permissive for MVP testing
DROP POLICY IF EXISTS "Enable all access for referrals" ON public.referrals;
CREATE POLICY "Enable all access for referrals" ON public.referrals FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for students" ON public.students;
CREATE POLICY "Enable all access for students" ON public.students FOR ALL USING (true) WITH CHECK (true);

-- 3. Insert some dummy students for testing if none exist
-- First, get the default school ID
DO $$
DECLARE
    default_school_id uuid;
BEGIN
    SELECT id INTO default_school_id FROM public.schools WHERE name = 'HearSafe Elementary' LIMIT 1;
    
    IF default_school_id IS NOT NULL THEN
        INSERT INTO public.students (first_name, last_name, age, class, section, school_id)
        VALUES 
            ('Rahul', 'Sharma', 10, '5th', 'A', default_school_id),
            ('Priya', 'Patel', 9, '4th', 'B', default_school_id),
            ('Anjali', 'Singh', 11, '6th', 'A', default_school_id)
        ON CONFLICT DO NOTHING;
    END IF;
END $$;

-- 4. Diagnostic query (Run this separately to see your doctor ID)
-- SELECT id, name, profile_id FROM public.ent_doctors;
