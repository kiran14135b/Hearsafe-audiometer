-- Create screening_sessions table
create table if not exists public.screening_sessions (
    id uuid default uuid_generate_v4() primary key,
    school_id uuid references public.schools(id) on delete cascade not null,
    class text not null,
    student_count integer default 0,
    scheduled_at timestamp with time zone not null,
    status text check (status in ('pending', 'in-progress', 'completed')) default 'pending' not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS and Real-time
alter table public.screening_sessions enable row level security;
create policy "Enable all access for screening_sessions" on public.screening_sessions for all using (true) with check (true);
alter publication supabase_realtime add table public.screening_sessions;

-- Insert initial demo sessions
insert into public.screening_sessions (school_id, class, student_count, scheduled_at, status)
values 
    ('d1ba280f-90db-4927-8178-5d43ef19ec6b', '7th Grade - Section A', 24, now() - interval '2 hours', 'completed'),
    ('d1ba280f-90db-4927-8178-5d43ef19ec6b', '5th Grade - Section B', 18, now(), 'in-progress'),
    ('d1ba280f-90db-4927-8178-5d43ef19ec6b', '8th Grade - All', 42, now() + interval '3 hours', 'pending')
on conflict do nothing;
