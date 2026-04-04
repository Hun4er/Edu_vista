import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { 
    MessageSquare, 
    Building2, 
    Clock, 
    CheckCircle, 
    XCircle, 
    PlusCircle, 
    LayoutDashboard,
    ArrowRight
} from 'lucide-react';

const VolunteerDashboard = () => {
    const { user } = useAuth();
    
    const [colleges, setColleges] = useState([]);
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== 'volunteer') return;

        const fetchDashboardData = async () => {
            try {
                const [collegesRes, chatsRes] = await Promise.all([
                    API.get('/colleges/my?limit=50'),
                    API.get('/chat/conversations')
                ]);
                
                setColleges(collegesRes.data.colleges || []);
                setChats(chatsRes.data || []);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user]);

    // Derived Statistics
    const stats = {
        total: colleges.length,
        pending: colleges.filter(c => c.status === 'pending').length,
        approved: colleges.filter(c => c.status === 'approved').length,
        rejected: colleges.filter(c => c.status === 'rejected').length,
        activeChats: chats.length
    };

    if (!user || user.role !== 'volunteer') return null;

    if (loading) {
        return (
            <div className="pt-24 pb-16 min-h-[60vh] flex justify-center items-center">
                <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="pt-20 pb-12 min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">{user.name}</span>! 👋
                    </h1>
                    <p className="text-gray-500 mt-1 font-medium">Here's what is happening with your submissions and student chats.</p>
                </div>

                {/* Section 1: Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                            <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">My Colleges</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-yellow-100 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-yellow-50 flex items-center justify-center text-yellow-600 shrink-0">
                            <Clock className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Pending</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-green-100 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Approved</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-red-100 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-500 shrink-0">
                            <XCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Rejected</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-emerald-100 flex items-center gap-4 col-span-2 md:col-span-1 lg:col-span-1">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                            <MessageSquare className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.activeChats}</p>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Chats</p>
                        </div>
                    </div>
                </div>

                {/* Section 2: Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    <Link
                        to="/volunteer/add-college"
                        className="flex items-center justify-center gap-2 p-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition-colors font-bold"
                    >
                        <PlusCircle className="w-5 h-5" />
                        Add New College
                    </Link>
                    <Link
                        to="/my-colleges"
                        className="flex items-center justify-center gap-2 p-4 bg-white hover:bg-gray-50 text-gray-800 border border-gray-200 rounded-xl shadow-sm transition-colors font-bold"
                    >
                        <LayoutDashboard className="w-5 h-5" />
                        Manage My Submissions
                    </Link>
                    <Link
                        to="/volunteer/chat"
                        className="flex items-center justify-center gap-2 p-4 bg-white hover:bg-gray-50 text-emerald-700 border border-emerald-100 rounded-xl shadow-sm transition-colors font-bold"
                    >
                        <MessageSquare className="w-5 h-5" />
                        Open Chat Dashboard
                    </Link>
                </div>

                {/* Information Grids */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Section 3: Recent Activity (Colleges) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-gray-400" />
                                Recent College Submissions
                            </h2>
                            <Link to="/my-colleges" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">View All</Link>
                        </div>
                        <div className="p-6 flex-1">
                            {colleges.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-400 text-sm">You haven't submitted any colleges yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {colleges.slice(0, 5).map(college => (
                                        <div key={college._id} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-gray-300 transition-colors gap-4">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-gray-900 truncate">{college.name}</h3>
                                                <p className="text-xs font-medium text-gray-400 mt-0.5">
                                                    Submitted {new Date(college.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="shrink-0">
                                                <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-md border ${
                                                    college.status === 'approved' 
                                                        ? 'bg-green-50 text-green-700 border-green-200' 
                                                        : college.status === 'rejected'
                                                        ? 'bg-red-50 text-red-700 border-red-200'
                                                        : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                                }`}>
                                                    {college.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Section 5: Active Chats */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-emerald-500" />
                                Recent Student Chats
                            </h2>
                            <Link to="/volunteer/chat" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">Go to Chat</Link>
                        </div>
                        <div className="p-6 flex-1">
                            {chats.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-400 text-sm">No active chats with students right now.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {chats.slice(0, 5).map(chat => {
                                        const student = chat.participants.find(p => p._id !== user._id) || chat.participants[0];
                                        return (
                                            <Link 
                                                key={chat._id} 
                                                to="/volunteer/chat"
                                                className="flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-emerald-200 group transition-colors"
                                            >
                                                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0 group-hover:bg-emerald-200 transition-colors">
                                                    {student?.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between">
                                                        <h3 className="font-bold text-gray-900 truncate">{student?.name}</h3>
                                                        <span className="text-xs font-medium text-gray-400 shrink-0 ml-2">
                                                            {new Date(chat.updatedAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-500 truncate mt-0.5 max-w-[90%]">
                                                        {chat.lastMessage || 'New conversation'}
                                                    </p>
                                                </div>
                                                <div className="shrink-0 text-emerald-600 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all">
                                                    <ArrowRight className="w-5 h-5" />
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default VolunteerDashboard;
