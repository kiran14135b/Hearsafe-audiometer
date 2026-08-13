import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://nrmghzoggdvqlhzxeyzl.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_WEa29FzWEOuokTfmBkcgkw_lYKslYKX';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function run() {
    try {
        console.log("Fetching a student ID...");
        const { data: students, error: err1 } = await supabase.from('students').select('id').limit(1);
        if (err1) throw err1;
        if (!students || students.length === 0) {
            console.log("No students found.");
            return;
        }
        const studentId = students[0].id;
        console.log("Testing with student ID:", studentId);

        const upsertData = {
            student_id: studentId,
            module_type: 'game',
            module_id: 'daily_quiz',
            score: 100,
            completed: true,
            last_played: new Date().toISOString()
        };

        const { data: existingRecords, error: fetchErr } = await supabase
            .from('student_progress')
            .select('id')
            .eq('student_id', studentId)
            .eq('module_type', 'game')
            .eq('module_id', 'daily_quiz')
            .limit(1);

        if (fetchErr) throw fetchErr;

        if (existingRecords && existingRecords.length > 0) {
            console.log("Updating existing record:", existingRecords[0].id);
            const { data, error } = await supabase.from('student_progress').update(upsertData).eq('id', existingRecords[0].id);
            if (error) throw error;
            console.log("Update success!");
        } else {
            console.log("Inserting new record...");
            const { data, error } = await supabase.from('student_progress').insert(upsertData);
            if (error) throw error;
            console.log("Insert success!");
        }
    } catch (e) {
        console.error("SUPABASE ERROR:", e);
    }
}

run();
