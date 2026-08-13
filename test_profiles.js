import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://nrmghzoggdvqlhzxeyzl.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_WEa29FzWEOuokTfmBkcgkw_lYKslYKX';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkProfiles() {
    const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*');

    if (error) {
        console.error("Error fetching profiles:", error);
    } else {
        console.log("Profiles found:", profiles.length);
        console.log("Profile IDs and Roles:", profiles.map(p => ({ id: p.id, role: p.role, name: p.full_name })));
    }
}

checkProfiles();
