export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            schools: {
                Row: {
                    id: string
                    name: string
                    access_code: string
                    address: string | null
                    city: string | null
                    state: string | null
                    zip: string | null
                    is_active: boolean
                    is_approved: boolean
                    contact_name: string | null
                    contact_email: string | null
                    contact_phone: string | null
                }
                Insert: {
                    id?: string
                    name: string
                    access_code: string
                    address?: string | null
                    city?: string | null
                    state?: string | null
                    zip?: string | null
                    is_active?: boolean
                    is_approved?: boolean
                    contact_name?: string | null
                    contact_email?: string | null
                    contact_phone?: string | null
                }
                Update: {
                    id?: string
                    name?: string
                    access_code?: string
                    address?: string | null
                    city?: string | null
                    state?: string | null
                    zip?: string | null
                    is_active?: boolean
                    is_approved?: boolean
                    contact_name?: string | null
                    contact_email?: string | null
                    contact_phone?: string | null
                }
            }
            profiles: {
                Row: {
                    id: string
                    full_name: string
                    email: string
                    role: string
                    phone: string | null
                    avatar_url: string | null
                    school_id: string | null
                    is_active: boolean
                    is_approved: boolean | null
                    last_login: string | null
                    email_verified: boolean
                    two_factor_enabled: boolean
                    notification_preferences: Json
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    full_name: string
                    email: string
                    role: string
                    phone?: string | null
                    avatar_url?: string | null
                    school_id?: string | null
                    is_active?: boolean
                    is_approved?: boolean | null
                    last_login?: string | null
                    email_verified?: boolean
                    two_factor_enabled?: boolean
                    notification_preferences?: Json
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    full_name?: string
                    email?: string
                    role?: string
                    phone?: string | null
                    avatar_url?: string | null
                    school_id?: string | null
                    is_active?: boolean
                    is_approved?: boolean | null
                    last_login?: string | null
                    email_verified?: boolean
                    two_factor_enabled?: boolean
                    notification_preferences?: Json
                    created_at?: string
                    updated_at?: string
                }
            }
            students: {
                Row: {
                    id: string
                    profile_id: string | null
                    first_name: string
                    last_name: string
                    age: number | null
                    gender: string | null
                    class: string
                    section: string
                    parent_id: string | null
                    school_id: string
                    academic_year: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    profile_id?: string | null
                    first_name: string
                    last_name: string
                    age?: number | null
                    gender?: string | null
                    class: string
                    section: string
                    parent_id?: string | null
                    school_id: string
                    academic_year?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    profile_id?: string | null
                    first_name?: string
                    last_name?: string
                    age?: number | null
                    gender?: string | null
                    class?: string
                    section?: string
                    parent_id?: string | null
                    school_id?: string
                    academic_year?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            health_workers: {
                Row: {
                    id: string
                    profile_id: string
                    license_number: string | null
                    npi_number: string | null
                    primary_school_id: string | null
                    status: 'pending' | 'active' | 'inactive'
                    verified_at: string | null
                }
                Insert: {
                    id?: string
                    profile_id: string
                    license_number?: string | null
                    npi_number?: string | null
                    primary_school_id?: string | null
                    status?: 'pending' | 'active' | 'inactive'
                    verified_at?: string | null
                }
                Update: {
                    id?: string
                    profile_id?: string
                    license_number?: string | null
                    npi_number?: string | null
                    primary_school_id?: string | null
                    status?: 'pending' | 'active' | 'inactive'
                    verified_at?: string | null
                }
            }
            educators: {
                Row: {
                    id: string
                    profile_id: string
                    employee_id: string | null
                    primary_school_id: string | null
                    subjects: string[] | null
                    status: 'pending' | 'active' | 'inactive'
                }
                Insert: {
                    id?: string
                    profile_id: string
                    employee_id?: string | null
                    primary_school_id?: string | null
                    subjects?: string[] | null
                    status?: 'pending' | 'active' | 'inactive'
                }
                Update: {
                    id?: string
                    profile_id?: string
                    employee_id?: string | null
                    primary_school_id?: string | null
                    subjects?: string[] | null
                    status?: 'pending' | 'active' | 'inactive'
                }
            }
            ent_doctors: {
                Row: {
                    id: string
                    profile_id: string | null
                    name: string | null
                    clinic_name: string | null
                    license_number: string | null
                    npi_number: string | null
                    practice_name: string | null
                    practice_address: string | null
                    practice_phone: string | null
                    verification_status: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    profile_id?: string | null
                    name?: string | null
                    clinic_name?: string | null
                    license_number?: string | null
                    npi_number?: string | null
                    practice_name?: string | null
                    practice_address?: string | null
                    practice_phone?: string | null
                    verification_status?: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    profile_id?: string | null
                    name?: string | null
                    clinic_name?: string | null
                    license_number?: string | null
                    npi_number?: string | null
                    practice_name?: string | null
                    practice_address?: string | null
                    practice_phone?: string | null
                    verification_status?: string
                    created_at?: string
                }
            }
            parent_child_relationships: {
                Row: {
                    id: string
                    parent_id: string
                    child_id: string
                    relationship: string | null
                    verified: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    parent_id: string
                    child_id: string
                    relationship?: string | null
                    verified?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    parent_id?: string
                    child_id?: string
                    relationship?: string | null
                    verified?: boolean
                    created_at?: string
                }
            }
            screenings: {
                Row: {
                    id: string
                    student_id: string
                    health_worker_id: string | null
                    left_ear_results: Json
                    right_ear_results: Json
                    overall_status: 'Normal' | 'Mild' | 'Moderate' | 'Moderately Severe' | 'Severe' | 'Profound' | null
                    health_score: number | null
                    reliability_score: number | null
                    classification: 'Normal' | 'Mild' | 'Moderate' | 'Moderately Severe' | 'Severe' | 'Profound' | null
                    screening_status: 'pass' | 'monitor' | 'refer' | null
                    ai_flag: boolean | null
                    ambient_noise_level: number | null
                    notes: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    student_id: string
                    health_worker_id?: string | null
                    left_ear_results: Json
                    right_ear_results: Json
                    overall_status?: 'Normal' | 'Mild' | 'Moderate' | 'Moderately Severe' | 'Severe' | 'Profound' | null
                    health_score?: number | null
                    reliability_score?: number | null
                    classification?: 'Normal' | 'Mild' | 'Moderate' | 'Moderately Severe' | 'Severe' | 'Profound' | null
                    screening_status?: 'pass' | 'monitor' | 'refer' | null
                    ai_flag?: boolean | null
                    ambient_noise_level?: number | null
                    notes?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    student_id?: string
                    health_worker_id?: string | null
                    left_ear_results?: Json
                    right_ear_results?: Json
                    overall_status?: 'Normal' | 'Mild' | 'Moderate' | 'Moderately Severe' | 'Severe' | 'Profound' | null
                    health_score?: number | null
                    reliability_score?: number | null
                    classification?: 'Normal' | 'Mild' | 'Moderate' | 'Moderately Severe' | 'Severe' | 'Profound' | null
                    screening_status?: 'pass' | 'monitor' | 'refer' | null
                    ai_flag?: boolean | null
                    ambient_noise_level?: number | null
                    notes?: string | null
                    created_at?: string
                }
            }
            referrals: {
                Row: {
                    id: string
                    screening_id: string | null
                    student_id: string
                    receiving_doctor_id: string
                    health_worker_id: string | null
                    status: 'pending' | 'accepted' | 'completed' | 'cancelled'
                    created_at: string
                }
                Insert: {
                    id?: string
                    screening_id?: string | null
                    student_id: string
                    receiving_doctor_id: string
                    health_worker_id?: string | null
                    status?: 'pending' | 'accepted' | 'completed' | 'cancelled'
                    created_at?: string
                }
                Update: {
                    id?: string
                    screening_id?: string | null
                    student_id?: string
                    receiving_doctor_id?: string
                    health_worker_id?: string | null
                    status?: 'pending' | 'accepted' | 'completed' | 'cancelled'
                    created_at?: string
                }
            }
            notifications: {
                Row: {
                    id: string
                    user_id: string
                    message: string
                    read: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    message: string
                    read?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    message?: string
                    read?: boolean
                    created_at?: string
                }
            }
            appointments: {
                Row: {
                    id: string
                    patient_id: string
                    doctor_id: string
                    clinic_id: string | null
                    appointment_date: string
                    status: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
                    reason: string | null
                    notes: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    patient_id: string
                    doctor_id: string
                    clinic_id?: string | null
                    appointment_date: string
                    status?: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
                    reason?: string | null
                    notes?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    patient_id?: string
                    doctor_id?: string
                    clinic_id?: string | null
                    appointment_date?: string
                    status?: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
                    reason?: string | null
                    notes?: string | null
                    created_at?: string
                }
            }
        }
    }
}
