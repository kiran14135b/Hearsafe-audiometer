import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { startOfDay, endOfDay, format } from 'date-fns';

type StudentRow = { id: string; class: string };
type ScreeningRow = { id: string; student_id: string; overall_status: string | null; created_at: string };

export type DashboardActivity = {
    id: string;
    type: string;
    message: string;
    time: string;
    severity: 'normal' | 'mild' | 'moderate' | 'severe' | 'profound';
};

export type TodaySchedule = {
    id: string;
    time: string;
    class: string;
    students: number;
    status: 'completed' | 'in-progress' | 'pending';
};




export function useEducatorDashboard(schoolId: string | null) {
    return useQuery({
        queryKey: ['educatorDashboard', schoolId],
        queryFn: async () => {


            const { data: rawStudents, error: sErr } = await supabase
                .from('students')
                .select('id, class')
                .eq('school_id', schoolId!);

            if (sErr || !rawStudents) {
                return {
                    totalStudents: 0,
                    testsThisMonth: 0,
                    needFollowUp: 0,
                    activeClasses: 0,
                    classDistribution: [],
                    recentActivity: [] as DashboardActivity[],
                    todaySchedule: [] as TodaySchedule[],
                };
            }
            const students = rawStudents as unknown as StudentRow[];

            const now = new Date();
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

            const { data: rawScreenings } = await supabase
                .from('screenings')
                .select('id, student_id, overall_status, created_at')
                .gte('created_at', monthStart)
                .in('student_id', students.map(s => s.id));

            const screenings = (rawScreenings ?? []) as unknown as ScreeningRow[];

            const needFollowUp = screenings.filter((s: ScreeningRow) =>
                s.overall_status === 'Moderate' || s.overall_status === 'Severe' || s.overall_status === 'Profound'
            ).length;

            // Fetch recent activity (last 10 screenings for this school)
            const { data: rawRecent } = await supabase
                .from('screenings')
                .select(`
                    id, 
                    overall_status, 
                    created_at,
                    students!inner (
                        first_name,
                        last_name,
                        schools (name)
                    )
                `)
                .in('student_id', students.map(s => s.id))
                .order('created_at', { ascending: false })
                .limit(10);

            const recentActivity: DashboardActivity[] = (rawRecent || []).map((s: any) => ({
                id: s.id,
                type: 'screening',
                message: `${s.students.first_name} ${s.students.last_name} (${s.students.schools?.name || 'Unknown'}) — ${s.overall_status} health status detected.`,
                time: new Date(s.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
                severity: (s.overall_status?.toLowerCase().replace(' ', '-') || 'normal') as any
            }));

            const classes = [...new Set(students.map(s => s.class))];
            const classDistribution = classes.map(cls => {
                const classStudents = students.filter(s => s.class === cls);
                const classStudentIds = classStudents.map(cs => cs.id);
                const classScreenings = screenings.filter((s: ScreeningRow) => classStudentIds.includes(s.student_id));
                
                // For completion %, we want unique students screened in this period
                const uniqueStudentsScreened = new Set(classScreenings.map((s: ScreeningRow) => s.student_id)).size;

                return {
                    class: cls,
                    students: classStudents.length,
                    screened: uniqueStudentsScreened,
                    normal: classScreenings.filter((s: ScreeningRow) => s.overall_status === 'Normal').length,
                    mild: classScreenings.filter((s: ScreeningRow) => s.overall_status === 'Mild').length,
                    moderate: classScreenings.filter((s: ScreeningRow) => s.overall_status === 'Moderate').length,
                    severe: classScreenings.filter((s: ScreeningRow) => s.overall_status === 'Severe').length,
                    profound: classScreenings.filter((s: ScreeningRow) => s.overall_status === 'Profound').length,
                };
            });

            // Fetch today's screening sessions
            const today = startOfDay(new Date()).toISOString();
            const tomorrow = endOfDay(new Date()).toISOString();

            const { data: rawSessions } = await supabase
                .from('screening_sessions')
                .select('*')
                .eq('school_id', schoolId!)
                .gte('scheduled_at', today)
                .lte('scheduled_at', tomorrow)
                .order('scheduled_at', { ascending: true });

            const todaySchedule: TodaySchedule[] = (rawSessions || []).map((s: any) => ({
                id: s.id,
                time: format(new Date(s.scheduled_at), 'hh:mm a'),
                class: s.class,
                students: s.student_count,
                status: s.status as any
            }));

            return {
                totalStudents: students.length,
                testsThisMonth: screenings.length,
                needFollowUp,
                activeClasses: classes.length,
                classDistribution,
                recentActivity,
                todaySchedule,
            };
        },
        enabled: !!schoolId,
        staleTime: 30_000,
    });
}
