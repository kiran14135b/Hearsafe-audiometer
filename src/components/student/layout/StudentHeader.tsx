import { Menu, Search } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export function StudentHeader() {
    const { profile } = useAuth();

    // Placeholder for onMenuButtonClick to ensure syntactical correctness.
    // In a real application, this function would likely be passed as a prop
    // or defined elsewhere to handle sidebar toggling.
    const onMenuButtonClick = () => {
        console.log('Menu button clicked');
    };

    return (
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 sticky top-0 z-30">
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuButtonClick}
                    className="p-2 hover:bg-gray-50 rounded-lg lg:hidden"
                >
                    <Menu className="h-5 w-5 text-gray-600" />
                </button>
                <div className="hidden sm:block">
                    <p className="text-xs font-medium text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <h2 className="text-sm font-bold text-gray-900 leading-tight">Welcome back, {profile?.full_name?.split(' ')[0] || 'Student'}! 👋</h2>
                </div>
            </div>

            <div className="flex items-center gap-3 md:gap-6">
                <div className="relative hidden md:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search activities..."
                        className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all w-64"
                    />
                </div>

                <div className="flex items-center gap-3 pl-3 md:pl-6 md:border-l border-gray-100">
                    <div className="text-right hidden sm:block">
                        <p className="text-xs font-bold text-gray-900">{profile?.full_name || 'Guest'}</p>
                        <p className="text-[10px] font-medium text-indigo-600 uppercase tracking-wider">Student Portal</p>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center overflow-hidden">
                        {profile?.avatar_url ? (
                            <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-xl">😊</span>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
