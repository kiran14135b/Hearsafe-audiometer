import { Outlet } from 'react-router-dom';
import { EducatorSidebar } from './EducatorSidebar';
import { EducatorHeader } from './EducatorHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useEducatorRealtime } from '../../../hooks/realtime/useEducatorRealtime';

export default function EducatorLayout() {
    const { profile } = useAuth();
    useEducatorRealtime(profile?.school_id ?? undefined);

    return (
        <div className="flex h-screen bg-gray-50">
            <div className="hidden lg:flex lg:flex-shrink-0">
                <EducatorSidebar />
            </div>
            <div className="flex flex-1 flex-col overflow-hidden">
                <EducatorHeader />
                <main className="flex-1 overflow-y-auto outline-none">
                    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
