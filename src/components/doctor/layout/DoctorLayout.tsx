import { Outlet } from 'react-router-dom';
import { DoctorSidebar } from './DoctorSidebar';
import { DoctorHeader } from './DoctorHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useDoctorRealtime } from '../../../hooks/realtime/useDoctorRealtime';

export default function DoctorLayout() {
    const { profile } = useAuth();
    useDoctorRealtime(profile?.id);

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar — desktop only */}
            <div className="hidden lg:flex lg:flex-shrink-0">
                <DoctorSidebar />
            </div>

            <div className="flex flex-1 flex-col overflow-hidden">
                <DoctorHeader />
                <main className="flex-1 overflow-y-auto outline-none">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
