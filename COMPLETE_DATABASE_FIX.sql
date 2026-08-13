-- COMPLETE DATABASE REPAIR V2: UNIFY SCHOOLS & DATA
-- RUN THIS IN YOUR SUPABASE SQL EDITOR TO RESOLVE STUDENT VISIBILITY ISSUES

-- 1. Ensure health_worker_id exists on referrals
ALTER TABLE public.referrals ADD COLUMN IF NOT EXISTS health_worker_id uuid REFERENCES public.profiles(id);

-- 2. Make screening_id nullable
ALTER TABLE public.referrals ALTER COLUMN screening_id DROP NOT NULL;

-- 3. SCHOOL ALIGNMENT (CRITICAL)
-- Identify the main school ID (HearSafe Elementary or the first one)
DO $$
DECLARE
    main_school_id uuid;
    dummy_school_id uuid := 'd1ba280f-90db-4927-8178-5d43ef19ec6b';
BEGIN
    -- Use 'HearSafe Elementary' if it exists, otherwise just the first school
    SELECT id INTO main_school_id FROM public.schools 
    ORDER BY (name = 'HearSafe Elementary') DESC LIMIT 1;

    IF main_school_id IS NOT NULL THEN
        -- 3a. Move all students from dummy school to real school
        UPDATE public.students 
        SET school_id = main_school_id 
        WHERE school_id = dummy_school_id;

        -- 3b. Update all profiles from dummy school to real school
        UPDATE public.profiles 
        SET school_id = main_school_id 
        WHERE school_id = dummy_school_id;

        -- 3c. Ensure at least some students exist in the main school
        INSERT INTO public.students (first_name, last_name, age, class, section, school_id)
        VALUES 
            ('Rahul', 'Sharma', 10, '5th', 'A', main_school_id),
            ('Priya', 'Patel', 9, '4th', 'B', main_school_id),
            ('Anjali', 'Singh', 11, '6th', 'A', main_school_id)
        ON CONFLICT DO NOTHING;
    END IF;
END $$;

-- 4. Enable Permissive RLS for MVP testing phase
DROP POLICY IF EXISTS "Enable all access for referrals" ON public.referrals;
CREATE POLICY "Enable all access for referrals" ON public.referrals FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for ent_doctors" ON public.ent_doctors;
CREATE POLICY "Enable all access for ent_doctors" ON public.ent_doctors FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for students" ON public.students;
CREATE POLICY "Enable all access for students" ON public.students FOR ALL USING (true) WITH CHECK (true);

-- 5. DIAGNOSTIC QUERY
-- SELECT count(*) as student_count, school_id FROM public.students GROUP BY school_id;
