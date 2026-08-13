import { Outlet } from 'react-router-dom';
import { StudentSidebar } from './StudentSidebar';
import { StudentHeader } from './StudentHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useStudentRealtime } from '../../../hooks/realtime/useStudentRealtime';

export default function StudentLayout() {
    const { profile } = useAuth();
    useStudentRealtime(profile?.id);

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar for desktop */}
            <div className="hidden lg:flex lg:flex-shrink-0">
                <StudentSidebar />
            </div>

            <div className="flex flex-1 flex-col overflow-hidden">
                <StudentHeader />

                <main className="flex-1 overflow-y-auto outline-none">
                    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
