import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

const Navbar = () => {
    const { user, activeRole, switchRole, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
    const profileDropdownRef = useRef(null);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => setMobileOpen(false), [location]);
    useEffect(() => setProfileDropdownOpen(false), [location]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
                setProfileDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleRoleSwitch = () => {
        const newRole = activeRole === 'volunteer' ? 'student' : 'volunteer';
        switchRole(newRole);
        setMobileOpen(false);
        setProfileDropdownOpen(false);
        navigate(newRole === 'volunteer' ? '/volunteer/dashboard' : '/');
    };

    const isActive = (path) => {
        // Exact match
        if (location.pathname === path) return true;
        // For volunteer routes, also match if current path starts with voluntary paths
        if (path === '/volunteer/dashboard' && location.pathname.startsWith('/volunteer/dashboard')) return true;
        if (path === '/my-colleges' && location.pathname.startsWith('/my-colleges')) return true;
        if (path === '/volunteer/chat' && location.pathname.startsWith('/volunteer/chat')) return true;
        if (path === '/volunteer/add-college' && (location.pathname.startsWith('/volunteer/add-college') || location.pathname.startsWith('/volunteer/edit-college'))) return true;
        return false;
    };

    const publicLinks = [
        { name: 'Home', path: '/' },
        { name: 'Explore Colleges', path: '/colleges' },
        { name: 'Compare', path: '/compare' },
        { name: 'Counselling', path: '/e-counselling' },
        { name: 'Community', path: '/chat' },
    ];

    const volunteerLinks = [
        { name: 'Home', path: '/volunteer/dashboard' },
        { name: 'Add College', path: '/volunteer/add-college' },
        { name: 'My Colleges', path: '/my-colleges' },
        { name: 'Chat', path: '/volunteer/chat' },
    ];

    // Check for volunteer accessibility
    const isApprovedVolunteer = user?.role === 'volunteer' || user?.isApprovedVolunteer;
    const navLinks = activeRole === 'volunteer' ? volunteerLinks : publicLinks;

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
                ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-gray-100'
                : 'bg-white/80 backdrop-blur-md'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 lg:h-18">
                    {/* Logo */}
                    <Link to={activeRole === 'volunteer' ? '/volunteer/dashboard' : '/'} className="group">
                        <Logo />
                    </Link>

                    {/* Desktop Links */}
                    <div className="hidden lg:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive(link.path)
                                    ? 'bg-purple-50 text-purple-700'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Right Side */}
                    <div className="hidden lg:flex items-center gap-3">
                        {user ? (
                            <>
                                {isApprovedVolunteer && (
                                    <button
                                        onClick={handleRoleSwitch}
                                        className="px-3 py-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-all flex items-center gap-1"
                                    >
                                        🔄 Switch to {activeRole === 'volunteer' ? 'Student' : 'Volunteer'}
                                    </button>
                                )}
                                <div className="flex items-center gap-3 pl-3 border-l border-gray-200 relative" ref={profileDropdownRef}>
                                    <button
                                        onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                        className="w-8 h-8 bg-gradient-to-br from-purple-600 to-purple-500 rounded-full flex items-center justify-center hover:shadow-lg hover:scale-105 transition-all"
                                    >
                                        <span className="text-white text-xs font-semibold">
                                            {user.name?.charAt(0).toUpperCase()}
                                        </span>
                                    </button>
                                    <span className="text-sm font-medium text-gray-700">{user.name}</span>

                                    {/* Profile Dropdown */}
                                    {profileDropdownOpen && (
                                        <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 min-w-max">
                                            <Link
                                                to={user.role === 'admin' ? '/admin/dashboard' : activeRole === 'volunteer' ? '/volunteer/dashboard' : '/student/dashboard'}
                                                className="block px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-t-lg"
                                            >
                                                Dashboard
                                            </Link>
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-b-lg"
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg transition-all"
                                >
                                    Log in
                                </Link>
                                <Link
                                    to="/colleges"
                                    className="px-5 py-2.5 text-sm font-semibold text-white bg-purple-600 rounded-xl hover:bg-purple-700 shadow-md shadow-purple-200 hover:shadow-lg hover:shadow-purple-300/50 transition-all duration-300"
                                >
                                    Start Exploring
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile hamburger */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label="Toggle menu"
                    >
                        <div className="w-5 h-5 flex flex-col justify-center gap-1.5">
                            <span
                                className={`block h-0.5 bg-gray-700 transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-1' : ''
                                    }`}
                            />
                            <span
                                className={`block h-0.5 bg-gray-700 transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''
                                    }`}
                            />
                            <span
                                className={`block h-0.5 bg-gray-700 transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-1' : ''
                                    }`}
                            />
                        </div>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-gray-100 animate-slide-down">
                    <div className="px-4 py-4 space-y-1">
                        {isApprovedVolunteer && (
                            <button
                                onClick={handleRoleSwitch}
                                className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 mb-2"
                            >
                                🔄 Switch to {activeRole === 'volunteer' ? 'Student' : 'Volunteer'} View
                            </button>
                        )}
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`block px-4 py-2.5 rounded-lg text-sm font-medium ${isActive(link.path)
                                    ? 'bg-purple-50 text-purple-700'
                                    : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                {link.name}
                            </Link>
                        ))}
                        <hr className="my-2 border-gray-100" />
                        {user ? (
                            <>
                                <button
                                    onClick={() => navigate(user.role === 'admin' ? '/admin/dashboard' : activeRole === 'volunteer' ? '/volunteer/dashboard' : '/student/dashboard')}
                                    className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
                                >
                                    Dashboard
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
                                >
                                    Log in
                                </Link>
                                <Link
                                    to="/colleges"
                                    className="block px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-purple-600 text-center"
                                >
                                    Start Exploring
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
