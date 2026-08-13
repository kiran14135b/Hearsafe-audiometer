
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUser() {
    // We can't easily check 'current' auth user from node without a token,
    // but we can check the profiles table if we have a sample email or just list them.
    console.log('Checking profiles...');
    const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, school_id')
        .limit(5);

    if (error) {
        console.error('Error fetching profiles:', error);
    } else {
        console.log('Sample profiles:', JSON.stringify(profiles, null, 2));
    }
}

checkUser();
