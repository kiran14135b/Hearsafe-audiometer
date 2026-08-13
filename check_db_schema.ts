
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env from the project root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
    console.log('Checking students table schema...');
    
    // Try to fetch one student to see the available columns
    const { data, error } = await supabase
        .from('students')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error fetching students:', error);
    } else if (data && data.length > 0) {
        console.log('Columns in students table:', Object.keys(data[0]));
    } else {
        console.log('No student data found, but table exists.');
        // Try to insert a dummy (will likely fail if required cols missing, but we see the error)
        const { error: insertError } = await supabase.from('students').insert({ 
            first_name: 'Test', 
            last_name: 'Test', 
            class: 'Test', 
            section: 'Test', 
            school_id: 'd1ba280f-90db-4927-8178-5d43ef19ec6b' 
        });
        if (insertError) {
             console.log('Insert error detail:', JSON.stringify(insertError, null, 2));
        }
    }

    // Also check schools
    const { data: schools, error: schoolError } = await supabase
        .from('schools')
        .select('name')
        .limit(5);
    
    if (schoolError) {
        console.error('Error fetching schools:', schoolError);
    } else {
        console.log('Schools found:', schools.map(s => s.name));
    }
}

checkSchema();
