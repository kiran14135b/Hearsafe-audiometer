import { Outlet } from 'react-router-dom';
import { HealthWorkerSidebar as Sidebar } from './HealthWorkerSidebar';
import { HealthWorkerHeader as Header } from './HealthWorkerHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useHealthWorkerRealtime } from '../../../hooks/realtime/useHealthWorkerRealtime';

export default function HealthWorkerLayout() {
    const { profile } = useAuth();
    useHealthWorkerRealtime(profile?.id);

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar for desktop */}
            <div className="hidden lg:flex lg:flex-shrink-0">
                <Sidebar />
            </div>

            <div className="flex flex-1 flex-col overflow-hidden">
                <Header />

                <main className="flex-1 overflow-y-auto outline-none">
                    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
