
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkHealthWorker() {
    console.log('Checking health_worker profiles...');
    const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, school_id')
        .eq('role', 'health_worker')
        .limit(5);

    if (error) {
        console.error('Error fetching profiles:', error);
    } else {
        console.log('Health worker profiles:', JSON.stringify(profiles, null, 2));
    }
}

checkHealthWorker();
