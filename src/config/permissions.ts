export const ALL_ROLES = ['admin', 'health_worker', 'educator', 'student', 'parent', 'ent_doctor'] as const;

export type Role = typeof ALL_ROLES[number];

export const ROLE_LABELS: Record<Role, string> = {
    admin: 'Admin',
    health_worker: 'Health Worker',
    educator: 'Educator',
    student: 'Student',
    parent: 'Parent',
    ent_doctor: 'Ent Doctor',
};

export const ROLE_COLORS: Record<Role, string> = {
    admin: 'bg-red-100 text-red-700 border-red-200',
    health_worker: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    educator: 'bg-blue-100 text-blue-700 border-blue-200',
    student: 'bg-purple-100 text-purple-700 border-purple-200',
    parent: 'bg-amber-100 text-amber-700 border-amber-200',
    ent_doctor: 'bg-teal-100 text-teal-700 border-teal-200',
};

export const PERMISSIONS: Record<Role, string[]> = {
    admin: ['All permissions'],
    health_worker: ['View students', 'Conduct screenings', 'Submit referrals', 'View referrals'],
    educator: ['View class students', 'View screening results', 'Generate class reports'],
    student: ['View own results', 'Access learning center', 'View achievements'],
    parent: ['View child results', 'Book appointments', 'Message doctor'],
    ent_doctor: ['View patients', 'Manage referrals', 'Write clinical notes', 'Schedule appointments'],
};
