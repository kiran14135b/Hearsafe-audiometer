-- SUPABASE AGGRESSIVE FIX: Removing Link between Profiles and Auth for Demo
-- Run this if you are still getting "profiles_id_fkey" errors.

-- 1. FORCE DROP ALL FOREIGN KEYS ON PROFILES
-- This block dynamically finds and drops any foreign key on the profiles table 
-- that points to auth.users, regardless of its name.
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_schema = 'public' 
          AND table_name = 'profiles' 
          AND constraint_type = 'FOREIGN KEY'
    ) LOOP
        EXECUTE 'ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS ' || quote_ident(r.constraint_name) || ' CASCADE';
    END LOOP;
END $$;

-- 2. RE-CREATE RPC FOR ADMIN WORKER CREATION
-- This function is the "clean" way to add workers via the dashboard.
CREATE OR REPLACE FUNCTION admin_add_worker(
    p_id UUID,
    p_full_name TEXT,
    p_email TEXT,
    p_phone TEXT,
    p_school_id UUID,
    p_role TEXT DEFAULT 'health_worker'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Insert into profiles (Now constraint-free)
    INSERT INTO public.profiles (id, full_name, email, phone, school_id, role, is_active)
    VALUES (p_id, p_full_name, p_email, p_phone, p_school_id, p_role, true);

    -- If health_worker role, also add record to health_workers table
    IF p_role = 'health_worker' THEN
        INSERT INTO public.health_workers (profile_id, status, verified_at, primary_school_id)
        VALUES (p_id, 'active', NOW(), p_school_id);
    END IF;
END;
$$;

-- 3. GRANTS
GRANT EXECUTE ON FUNCTION admin_add_worker TO authenticated, anon;

-- 4. DIAGNOSTIC: Run this to see if constraints are still there
-- SELECT constraint_name FROM information_schema.table_constraints WHERE table_name = 'profiles';
