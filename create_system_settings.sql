-- Create system_settings table to store platform configuration
create table if not exists public.system_settings (
    id text primary key,
    value jsonb not null,
    description text,
    category text, -- 'feature_flag', 'integration', 'platform', 'security'
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.system_settings enable row level security;

-- Create policy for all access (for MVP/Admin)
drop policy if exists "Enable all access for system_settings" on public.system_settings;
create policy "Enable all access for system_settings" on public.system_settings for all using (true) with check (true);

-- Insert initial values
insert into public.system_settings (id, category, value, description) values
    ('feature_flags', 'feature_flag', '{
        "audio_screening": true,
        "ent_referrals": true,
        "parent_portal": true,
        "student_portal": true,
        "real_time_alerts": true,
        "ai_analysis": false,
        "offline_mode": true,
        "bulk_export": false
    }'::jsonb, 'Platform feature flag toggles'),
    
    ('integrations', 'integration', '[
        {"name": "Supabase", "status": "connected", "desc": "PostgreSQL database + auth + realtime"},
        {"name": "SendGrid", "status": "connected", "desc": "Email delivery & transactional emails"},
        {"name": "Twilio", "status": "disconnected", "desc": "SMS OTP & appointment reminders"},
        {"name": "Google Analytics", "status": "connected", "desc": "Usage analytics & user tracking"}
    ]'::jsonb, 'Third-party integration statuses'),

    ('security_settings', 'security', '{
        "mfa_enforced": false,
        "strong_passwords": true,
        "hipaa_logging": true,
        "min_password_length": 8,
        "max_login_attempts": 5
    }'::jsonb, 'System security configurations'),

    ('platform_settings', 'platform', '{
        "app_name": "HearSafe",
        "support_email": "support@hearsafe.app",
        "data_region": "Asia-South1 (Mumbai)",
        "timezone": "Asia/Kolkata (IST +05:30)",
        "session_timeout": 30
    }'::jsonb, 'General platform settings'),

    ('api_keys', 'api', '[
        {"name": "Supabase API Key", "key": "sbp_a3f2...9d81", "type": "Database", "created": "2024-08-01", "lastUsed": "2m ago"},
        {"name": "SendGrid Email API", "key": "SG.k3x...m9p4", "type": "Notifications", "created": "2024-08-01", "lastUsed": "1h ago"},
        {"name": "Twilio SMS API", "key": "SK4d9...3c7f", "type": "SMS", "created": "2024-09-01", "lastUsed": "3d ago"}
    ]'::jsonb, 'Encryption-ready storage for API keys')
on conflict (id) do update set 
    value = excluded.value,
    updated_at = now();
