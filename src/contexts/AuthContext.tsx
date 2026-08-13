import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Session, User } from '@supabase/supabase-js';
import type { Database } from '../types/database';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface AuthContextType {
    session: Session | null;
    user: User | null;
    profile: Profile | null;
    isLoading: boolean;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {


        // Initial session fetch
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                fetchProfile(session.user.id, session.user);
            } else {
                setIsLoading(false);
            }
        });

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession);
            setUser(newSession?.user ?? null);
            if (newSession?.user) {
                fetchProfile(newSession.user.id, newSession.user);
            } else {
                setProfile(null);
                setIsLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchProfile = async (userId: string, currentUser?: User) => {
        setIsLoading(true);



        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                console.warn('Profile not found in DB. Attempting to auto-create...', error.message);
                if (currentUser && (currentUser.user_metadata || currentUser.email)) {
                    const fallbackProfile = {
                        id: userId,
                        role: currentUser.user_metadata?.role || 'health_worker',
                        full_name: currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'User',
                        email: currentUser.email || '',
                        school_id: 'd1ba280f-90db-4927-8178-5d43ef19ec6b', // Dummy fallback
                        avatar_url: currentUser.user_metadata?.avatar_url || null,
                        is_approved: currentUser.user_metadata?.role === 'admin', // Auto-approve admin
                    };

                    const { data: insertedProfile, error: insertError } = await supabase
                        .from('profiles')
                        .upsert([fallbackProfile] as any)
                        .select()
                        .single();

                    if (!insertError && insertedProfile) {
                        console.log('Successfully auto-created missing profile.');
                        setProfile(insertedProfile as Profile);
                    } else {
                        console.error('Failed to auto-create profile:', insertError);
                        // Complete local fallback if insert fails
                        setProfile({
                            ...fallbackProfile,
                            is_active: true,
                            created_at: currentUser.created_at,
                            updated_at: currentUser.updated_at || new Date().toISOString(),
                            last_login: new Date().toISOString(),
                            email_verified: true,
                            two_factor_enabled: false,
                            notification_preferences: {} as any,
                            phone: null
                        } as Profile);
                    }
                } else {
                    setProfile(null);
                }
            } else {
                setProfile(data);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const signOut = async () => {

        try {
            await supabase.auth.signOut();
        } catch (e) {
            console.error('Logout error', e);
        }
    };

    return (
        <AuthContext.Provider value={{ session, user, profile, isLoading, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
