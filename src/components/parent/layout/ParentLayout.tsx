import { Outlet } from 'react-router-dom';
import { ParentSidebar } from './ParentSidebar';
import { ParentHeader } from './ParentHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useParentRealtime } from '../../../hooks/realtime/useParentRealtime';

export default function ParentLayout() {
    const { profile } = useAuth();
    useParentRealtime(profile?.id);

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar — desktop only */}
            <div className="hidden lg:flex lg:flex-shrink-0">
                <ParentSidebar />
            </div>

            <div className="flex flex-1 flex-col overflow-hidden">
                <ParentHeader />

                <main className="flex-1 overflow-y-auto outline-none">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
