import { Link, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Building2, 
    BookOpen, 
    Users, 
    Headset, 
    UserCheck, 
    MessageSquare, 
    Star, 
    FileText, 
    Settings,
    LogOut,
    Menu,
    X,
    ClipboardCheck
} from 'lucide-react';


import { useAuth } from '../../context/AuthContext';

import { useState } from 'react';

const AdminSidebar = () => {
    const { logout } = useAuth();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    const navItems = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Colleges', path: '/admin/colleges', icon: Building2 },
        { name: 'College Requests', path: '/admin/college-requests', icon: ClipboardCheck },
        { name: 'Courses', path: '/admin/courses', icon: BookOpen },
        { name: 'Students', path: '/admin/students', icon: Users },
        { name: 'Counselling Requests', path: '/admin/counselling', icon: Headset },
        { name: 'Volunteers', path: '/admin/volunteers', icon: UserCheck },
        { name: 'Chats', path: '/admin/chats', icon: MessageSquare },


        { name: 'Applications', path: '/admin/applications', icon: FileText },
        { name: 'Reviews', path: '/admin/reviews', icon: Star },
        { name: 'Content', path: '/admin/content', icon: FileText },
        { name: 'Settings', path: '/admin/settings', icon: Settings },
    ];

    const toggleSidebar = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Mobile Hamburger overlay toggle */}
            <div className="lg:hidden fixed top-0 left-0 w-full bg-gray-900 text-white z-50 flex items-center justify-between px-4 py-3 shadow-md h-16">
                <span className="font-bold text-lg tracking-wide uppercase text-purple-400">Admin Panel</span>
                <button onClick={toggleSidebar} className="p-2 bg-gray-800 rounded-md focus:outline-none">
                    {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Sidebar Overlay for Mobile */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={toggleSidebar}
                ></div>
            )}

            {/* Main Sidebar Wrapper */}
            <aside className={`
                fixed top-0 left-0 h-screen w-[260px] bg-gray-900 text-gray-300 z-50 flex flex-col transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                
                {/* Branding Header */}
                <div className="h-16 flex items-center justify-center border-b border-gray-800 bg-gray-950 px-6 shrink-0 lg:mt-[72px] mt-0">
                    <div className="flex items-center gap-3">
                        <img src="/admin logo.png" alt="Admin Logo" className="w-10 h-10 object-contain rounded-lg" />
                        <h2 className="text-xl font-bold text-white tracking-widest hidden lg:block">EDUVISTA <span className="text-purple-500">ADMIN</span></h2>
                        <h2 className="text-xl font-bold text-white tracking-widest lg:hidden">ADMIN PANEL</h2>

                    </div>
                </div>

                {/* Navigation Links Scrollable Area */}
                <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                onClick={() => setIsOpen(false)}
                                className={`
                                    flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium
                                    ${isActive 
                                        ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30' 
                                        : 'hover:bg-gray-800 hover:text-white border border-transparent'}
                                `}
                            >
                                <Icon className={`w-5 h-5 ${isActive ? 'text-purple-400' : 'text-gray-400'}`} />
                                {item.name}
                            </Link>
                        );
                    })}
                </div>

                {/* Footer Action */}
                <div className="p-4 border-t border-gray-800 bg-gray-950 shrink-0">
                    <button 
                        onClick={logout}
                        className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-colors text-sm font-bold border border-red-500/20 hover:border-red-500"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </aside>
        </>
    );
};

export default AdminSidebar;
