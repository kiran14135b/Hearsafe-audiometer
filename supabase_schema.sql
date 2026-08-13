-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create schools table
create table if not exists public.schools (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  access_code text unique not null,
  address text,
  city text,
  state text,
  zip text,
  is_active boolean default true
);

-- Insert dummy school for MVP testing
insert into public.schools (id, name, access_code) values
  ('d1ba280f-90db-4927-8178-5d43ef19ec6b', 'HearSafe Elementary', 'HEAR-1234')
on conflict do nothing;

-- 2. Create profiles table (extends auth.users)
-- IMPORTANT: Must create auth.users if testing locally, otherwise Supabase has it.
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  email text unique not null,
  role text not null check (role in ('admin', 'health_worker', 'educator', 'student', 'parent', 'ent_doctor')),
  phone text,
  avatar_url text,
  school_id uuid references public.schools(id),
  is_active boolean default true,
  last_login timestamp with time zone,
  email_verified boolean default false,
  two_factor_enabled boolean default false,
  notification_preferences jsonb default '{"email": true, "sms": false, "push": true}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create students table
create table if not exists public.students (
    id uuid default uuid_generate_v4() primary key,
    profile_id uuid references public.profiles(id), -- For when student logs in
    first_name text not null,
    last_name text not null,
    age integer,
    gender text,
    class text not null,
    section text not null,
    parent_id uuid references public.profiles(id), 
    school_id uuid references public.schools(id) not null, 
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Create health workers table
create table if not exists public.health_workers (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles(id) unique,
  license_number text,
  npi_number text,
  primary_school_id uuid references public.schools(id),
  status text default 'pending' check (status in ('pending', 'active', 'inactive')),
  verified_at timestamp with time zone
);

-- 5. Create educators table
create table if not exists public.educators (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles(id) unique,
  employee_id text,
  primary_school_id uuid references public.schools(id),
  subjects text[],
  status text default 'pending'
);

-- 6. Create ent_doctors table
create table if not exists public.ent_doctors (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles(id) unique,
  name text, -- fallback for MVP non-profile doctors
  clinic_name text,
  license_number text,
  npi_number text unique,
  practice_name text,
  practice_address text,
  practice_phone text,
  verification_status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Insert dummy doctors for MVP testing
insert into public.ent_doctors (id, name, clinic_name, practice_name) values
  ('bb046894-6b95-4eb8-b1af-a4593ce0dc04', 'Dr. Sarah Jenkins', 'HearCare Specialists', 'HearCare Specialists'),
  ('1ba81b0a-7fb6-4ebd-aafa-85d773418546', 'Dr. Michael Chen', 'City Audiology', 'City Audiology'),
  ('d2a1b3c4-e5f6-4a5b-9c8d-7e6f5a4b3c2d', 'Dr. Emily Reed', 'ENT & Audiology Center', 'ENT & Audiology Center'),
  ('f1e2d3c4-b5a6-4a5b-8c7d-6e5f4a3b2c1d', 'Dr. Robert Wilson', 'Elite Hearing Clinic', 'Elite Hearing Clinic'),
  ('a1b2c3d4-e5f6-4a5b-9c8d-0e1f2a3b4c5d', 'Dr. Anita Gupta', 'Global Health ENT', 'Global Health ENT')
on conflict do nothing;

-- 7. Parent-child relationships
create table if not exists public.parent_child_relationships (
  id uuid default uuid_generate_v4() primary key,
  parent_id uuid references public.profiles(id),
  child_id uuid references public.profiles(id),
  relationship text,
  verified boolean default false,
  created_at timestamp with time zone default now()
);

-- 8. Create screenings table
create table if not exists public.screenings (
    id uuid default uuid_generate_v4() primary key,
    student_id uuid references public.students(id) on delete cascade not null,
    health_worker_id uuid references public.profiles(id), -- updated to refer to profile. Allow null for mock
    left_ear_results jsonb not null,
    right_ear_results jsonb not null,
    overall_status text check (overall_status in ('Normal', 'Mild', 'Moderate', 'Moderately Severe', 'Severe', 'Profound')),
    health_score numeric,
    reliability_score integer,
    classification text check (classification in ('Normal', 'Mild', 'Moderate', 'Moderately Severe', 'Severe', 'Profound')),
    screening_status text check (screening_status in ('pass', 'monitor', 'refer')),
    ai_flag boolean default false,
    ambient_noise_level numeric,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. Create referrals table
create table if not exists public.referrals (
    id uuid default uuid_generate_v4() primary key,
    screening_id uuid references public.screenings(id) on delete cascade,
    student_id uuid references public.students(id) on delete cascade not null,
    receiving_doctor_id uuid references public.ent_doctors(id) not null,
    health_worker_id uuid references public.profiles(id),
    status text check (status in ('pending', 'accepted', 'completed', 'cancelled')) default 'pending' not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 10. Create notifications table
create table if not exists public.notifications (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id),
    message text not null,
    read boolean default false not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 11. Create clinics table for ParentClinicFinder and Doctor affiliations
create table if not exists public.clinics (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    address text not null,
    city text,
    state text,
    zip text,
    phone text,
    email text,
    website text,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Insert dummy clinics for MVP testing
insert into public.clinics (id, name, address, city, state, zip) values
  ('c4fbd106-1934-4530-9bc7-1339ce6d2c4b', 'HearCare Specialists', '123 Main St', 'New York', 'NY', '10001'),
  ('a82d2cb2-70b1-4f05-8e2d-3fe299187ec9', 'City Audiology', '456 Market St', 'San Francisco', 'CA', '94105')
on conflict do nothing;

-- 12. Create appointments table (Parents scheduling Doctors)
create table if not exists public.appointments (
    id uuid default uuid_generate_v4() primary key,
    patient_id uuid references public.profiles(id) not null,
    doctor_id uuid references public.ent_doctors(id) not null,
    clinic_id uuid references public.clinics(id),
    appointment_date timestamp with time zone not null,
    status text check (status in ('scheduled', 'completed', 'cancelled', 'no_show')) default 'scheduled',
    reason text,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 13. Create conversations and messages tables (Messaging)
create table if not exists public.conversations (
    id uuid default uuid_generate_v4() primary key,
    participant1_id uuid references public.profiles(id) not null,
    participant2_id uuid references public.profiles(id) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(participant1_id, participant2_id)
);

create table if not exists public.messages (
    id uuid default uuid_generate_v4() primary key,
    conversation_id uuid references public.conversations(id) on delete cascade not null,
    sender_id uuid references public.profiles(id) not null,
    content text not null,
    read_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 14. Create student_progress table (Learning and Games)
create table if not exists public.student_progress (
    id uuid default uuid_generate_v4() primary key,
    student_id uuid references public.students(id) on delete cascade not null,
    module_type text not null check (module_type in ('game', 'lesson')),
    module_id text not null,
    score integer default 0,
    time_spent_seconds integer default 0,
    completed boolean default false,
    last_played timestamp with time zone default timezone('utc'::text, now()),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(student_id, module_type, module_id)
);

-- 15. Create audiograms table (Doctor Portal)
create table if not exists public.audiograms (
    id uuid default uuid_generate_v4() primary key,
    student_id uuid references public.students(id) on delete cascade not null,
    doctor_id uuid references public.ent_doctors(id) not null,
    screening_id uuid references public.screenings(id),
    left_ear_data jsonb not null,
    right_ear_data jsonb not null,
    diagnosis text,
    treatment_plan text,
    conducted_at timestamp with time zone default timezone('utc'::text, now()) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.health_workers enable row level security;
alter table public.educators enable row level security;
alter table public.ent_doctors enable row level security;
alter table public.parent_child_relationships enable row level security;
alter table public.screenings enable row level security;
alter table public.referrals enable row level security;
alter table public.notifications enable row level security;
alter table public.clinics enable row level security;
alter table public.appointments enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.student_progress enable row level security;
alter table public.audiograms enable row level security;

-- Create policies (Allow all operations for MVP. Production should restrict based on roles and IDs)
create policy "Enable all access for schools" on public.schools for all using (true) with check (true);
create policy "Enable all access for profiles" on public.profiles for all using (true) with check (true);
create policy "Enable all access for students" on public.students for all using (true) with check (true);
create policy "Enable all access for health_workers" on public.health_workers for all using (true) with check (true);
create policy "Enable all access for educators" on public.educators for all using (true) with check (true);
create policy "Enable all access for ent_doctors" on public.ent_doctors for all using (true) with check (true);
create policy "Enable all access for parent_child_relationships" on public.parent_child_relationships for all using (true) with check (true);
create policy "Enable all access for screenings" on public.screenings for all using (true) with check (true);
create policy "Enable all access for referrals" on public.referrals for all using (true) with check (true);
create policy "Enable all access for notifications" on public.notifications for all using (true) with check (true);
create policy "Enable all access for clinics" on public.clinics for all using (true) with check (true);
create policy "Enable all access for appointments" on public.appointments for all using (true) with check (true);
create policy "Enable all access for conversations" on public.conversations for all using (true) with check (true);
create policy "Enable all access for messages" on public.messages for all using (true) with check (true);
create policy "Enable all access for student_progress" on public.student_progress for all using (true) with check (true);
create policy "Enable all access for audiograms" on public.audiograms for all using (true) with check (true);

-- Enable real-time for core tables
alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.students;
alter publication supabase_realtime add table public.screenings;
alter publication supabase_realtime add table public.referrals;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversations;
alter publication supabase_realtime add table public.appointments;

-- Function to automatically update the updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Triggers
drop trigger if exists handle_updated_at on public.students;
drop trigger if exists handle_updated_at_students on public.students;
create trigger handle_updated_at_students
  before update on public.students
  for each row execute procedure public.handle_updated_at();

drop trigger if exists handle_updated_at_profiles on public.profiles;
create trigger handle_updated_at_profiles
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

drop trigger if exists handle_updated_at_conversations on public.conversations;
create trigger handle_updated_at_conversations
  before update on public.conversations
  for each row execute procedure public.handle_updated_at();

-- Supabase Auth Trigger to create profile
create or replace function public.handle_new_user() 
returns trigger as $$
declare
  new_role text;
  new_full_name text;
begin
  new_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
  new_full_name := new.raw_user_meta_data->>'full_name';

  -- 1. Insert Profile
  insert into public.profiles (id, full_name, email, role, avatar_url, school_id)
  values (
    new.id, 
    new_full_name, 
    new.email, 
    new_role,
    new.raw_user_meta_data->>'avatar_url',
    'd1ba280f-90db-4927-8178-5d43ef19ec6b'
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
      'd1ba280f-90db-4927-8178-5d43ef19ec6b' -- Default demo school
    );
  elsif new_role = 'health_worker' then
    insert into public.health_workers (profile_id, primary_school_id)
    values (new.id, 'd1ba280f-90db-4927-8178-5d43ef19ec6b');
  elsif new_role = 'educator' then
    insert into public.educators (profile_id, primary_school_id)
    values (new.id, 'd1ba280f-90db-4927-8178-5d43ef19ec6b');
  elsif new_role = 'ent_doctor' then
    insert into public.ent_doctors (profile_id, name, practice_name, npi_number)
    values (
        new.id, 
        new_full_name, 
        COALESCE(new.raw_user_meta_data->>'practice_name', 'Unknown Clinic'),
        new.raw_user_meta_data->>'npi_number'
    );
  end if;

  return new;
end;
$$ language plpgsql security definer;

-- Trigger the profile creation when a new user signs up via Supabase Auth
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Standard Role Grants
grant usage on schema public to anon, authenticated;
grant all privileges on all tables in schema public to anon, authenticated;
grant all privileges on all sequences in schema public to anon, authenticated;
