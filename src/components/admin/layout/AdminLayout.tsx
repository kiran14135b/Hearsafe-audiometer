import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useAdminRealtime } from '../../../hooks/realtime/useAdminRealtime';

export default function AdminLayout() {
    const { profile } = useAuth();
    useAdminRealtime(profile?.role === 'admin');

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            <AdminSidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <AdminHeader />
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
