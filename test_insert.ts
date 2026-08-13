
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
    console.log('Testing student insertion...');
    const payload = { 
        first_name: 'Debug', 
        last_name: 'Student', 
        class: '10th', 
        section: 'A', 
        school_id: 'd1ba280f-90db-4927-8178-5d43ef19ec6b',
        academic_year: '2025-26'
    };
    
    console.log('Payload:', payload);

    const { data, error } = await supabase
        .from('students')
        .insert(payload)
        .select();

    if (error) {
        console.error('Insert FAILED:', JSON.stringify(error, null, 2));
    } else {
        console.log('Insert SUCCESS:', data);
    }
}

testInsert();
