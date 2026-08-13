import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: string[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { profile, isLoading, user } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-500 font-medium animate-pulse">Verifying credentials...</p>
                </div>
            </div>
        );
    }

    if (!user || !profile) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check if account is approved
    const isApproved = profile.is_approved;
    const isPendingPage = location.pathname === '/pending-approval';

    if (!isApproved && !isPendingPage) {
        return <Navigate to="/pending-approval" replace />;
    }

    if (isApproved && isPendingPage) {
        return <Navigate to="/" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(profile.role)) {
        // Determine fallback route based on role
        let fallback = '/';
        switch (profile.role) {
            case 'admin': fallback = '/admin/dashboard'; break;
            case 'health_worker': fallback = '/health-worker'; break;
            case 'educator': fallback = '/educator/dashboard'; break;
            case 'student': fallback = '/student/dashboard'; break;
            case 'parent': fallback = '/parent/dashboard'; break;
            case 'ent_doctor': fallback = '/doctor/dashboard'; break;
        }
        return <Navigate to={fallback} replace />;
    }

    return <>{children}</>;
}
