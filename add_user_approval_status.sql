-- Add is_approved column to profiles table
alter table public.profiles add column if not exists is_approved boolean default false;

-- Auto-approve existing users for consistency
update public.profiles set is_approved = true;

-- Update the handle_new_user function to handle is_approved logic
create or replace function public.handle_new_user() 
returns trigger as $$
declare
  new_role text;
  new_full_name text;
  new_is_approved boolean;
begin
  new_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
  new_full_name := new.raw_user_meta_data->>'full_name';
  
  -- Admin is auto-approved, others need verification
  new_is_approved := (new_role = 'admin');

  -- 1. Insert Profile
  insert into public.profiles (id, full_name, email, role, avatar_url, school_id, is_approved)
  values (
    new.id, 
    new_full_name, 
    new.email, 
    new_role,
    new.raw_user_meta_data->>'avatar_url',
    'd1ba280f-90db-4927-8178-5d43ef19ec6b', -- Default demo school
    new_is_approved
  );

  -- 2. Insert Role-Specific Row
  if new_role = 'student' then
    insert into public.students (profile_id, first_name, last_name, class, section, school_id)
    values (
      new.id,
      split_part(new_full_name, ' ', 1),
      SUBSTRING(new_full_name FROM POSITION(' ' IN new_full_name) + 1),
      'Unknown', 
      'Unknown',
      'd1ba280f-90db-4927-8178-5d43ef19ec6b'
    );
  elsif new_role = 'health_worker' then
    insert into public.health_workers (profile_id, primary_school_id, status)
    values (new.id, 'd1ba280f-90db-4927-8178-5d43ef19ec6b', 'pending');
  elsif new_role = 'educator' then
    insert into public.educators (profile_id, primary_school_id, status)
    values (new.id, 'd1ba280f-90db-4927-8178-5d43ef19ec6b', 'pending');
  elsif new_role = 'ent_doctor' then
    insert into public.ent_doctors (profile_id, name, practice_name, npi_number, verification_status)
    values (
        new.id, 
        new_full_name, 
        COALESCE(new.raw_user_meta_data->>'practice_name', 'Unknown Clinic'),
        new.raw_user_meta_data->>'npi_number',
        'pending'
    );
  end if;

  return new;
end;
$$ language plpgsql security definer;
