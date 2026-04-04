import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { 
    Users, 
    Building2, 
    Headset, 
    UserCheck, 
    MessageSquare, 
    Activity, 
    ChevronRight, 
    Clock, 
    CheckCircle2,
    BookOpen
} from 'lucide-react';

const AdminDashboard = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [recentActivity, setRecentActivity] = useState([]);
    const [counsellingRequests, setCounsellingRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    // Protected Route Logic integrated natively
    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                navigate('/login');
            } else if (user.role !== 'admin') {
                navigate('/');
            }
        }
    }, [user, authLoading, navigate]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (user?.role !== 'admin') return;

            try {
                // Fetch stats, activities, and requests in parallel
                const [statsRes, activityRes, requestsRes] = await Promise.all([
                    API.get('/admin/stats'),
                    API.get('/admin/recent-activity'),
                    API.get('/admin/counselling-requests')
                ]);

                setStats(statsRes.data);
                setRecentActivity(activityRes.data);
                setCounsellingRequests(requestsRes.data);
            } catch (err) {
                console.error("Failed to load admin dashboard data", err);
            } finally {
                setLoading(false);
            }
        };

        if (user && user.role === 'admin') {
            fetchDashboardData();
        }
    }, [user]);

    // Format Dates properly
    const formatDate = (dateString) => {
        const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    // Prevent rendering admin shell until strictly validated to avoid flicker
    if (authLoading || (user && user.role !== 'admin')) {
        return <div className="min-h-screen bg-gray-50 pt-20 flex justify-center"><div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mt-20"></div></div>;
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full">
                
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">Platform overview and real-time management metrics.</p>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-center justify-between animate-pulse h-[104px]">
                                <div className="space-y-3 w-full">
                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                    <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Statistics Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-6 gap-4 mb-8">
                            <StatCard title="Total Colleges" value={stats?.totalColleges} icon={Building2} color="blue" to="/admin/colleges" />
                            <StatCard title="Total Students" value={stats?.totalStudents} icon={Users} color="purple" to="/admin/students" />
                            <StatCard title="Total Volunteers" value={stats?.totalVolunteers} icon={UserCheck} color="green" to="/admin/volunteers" />
                            <StatCard title="Counselling Requests" value={stats?.totalCounsellingRequests} icon={Headset} color="orange" to="/admin/counselling" />
                            <StatCard title="Active Chats" value={stats?.activeRequests} icon={MessageSquare} color="pink" to="/admin/chats" />
                            <StatCard title="Total Courses" value={stats?.totalCourses} icon={BookOpen} color="blue" to="/admin/courses" />
                        </div>
                        
                        {/* Deep Content Grid */}
                        <div className="grid grid-cols-1 xl:grid-cols-[1fr_350px] gap-6">
                            
                            {/* Left Column: Requests & Quick Actions */}
                            <div className="space-y-6 min-w-0">
                                
                                {/* Quick Actions Row */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        🚀 Quick Actions
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        <QuickActionButton to="/admin/colleges" label="Add/Manage Colleges" icon={Building2} />
                                        <QuickActionButton to="/admin/courses" label="Add/Manage Courses" icon={BookOpen} color="blue" />
                                        <QuickActionButton to="/admin/volunteers" label="Approve Volunteers" icon={UserCheck} color="green" />
                                        <QuickActionButton to="/admin/counselling" label="View Counselling" icon={Headset} color="orange" />
                                    </div>
                                </div>

                                {/* Latest Counselling Requests Panel */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                                    <div className="flex items-center justify-between p-6 border-b border-gray-100">
                                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                            <Headset className="w-5 h-5 text-purple-600" /> 
                                            Latest Counselling Requests
                                        </h2>
                                        <Link to="/admin/counselling" className="text-sm font-semibold text-purple-600 hover:text-purple-800 flex items-center gap-1 transition-colors">
                                            View all <ChevronRight className="w-4 h-4" />
                                        </Link>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm text-gray-600">
                                            <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase text-xs font-semibold">
                                                <tr>
                                                    <th className="px-6 py-4">Student</th>
                                                    <th className="px-6 py-4 hidden sm:table-cell">College/Course</th>
                                                    <th className="px-6 py-4">Status</th>
                                                    <th className="px-6 py-4 text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {counsellingRequests.length > 0 ? (
                                                    counsellingRequests.slice(0, 5).map((req) => (
                                                        <tr key={req._id} className="hover:bg-gray-50/50 transition-colors">
                                                            <td className="px-6 py-4">
                                                                <div className="font-bold text-gray-900">{req.fullName}</div>
                                                                <div className="text-xs text-gray-400 mt-0.5">{formatDate(req.createdAt)}</div>
                                                            </td>
                                                            <td className="px-6 py-4 hidden sm:table-cell">
                                                                <div className="font-medium text-gray-800 truncate max-w-[200px]">{req.college?.name || 'Any'}</div>
                                                                <div className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded inline-block mt-1">{req.course}</div>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <StatusBadge status={req.status} />
                                                            </td>
                                                            <td className="px-6 py-4 text-right">
                                                                <div className="flex items-center justify-end gap-2">
                                                                    <button className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-medium rounded-lg transition-colors border border-purple-100 text-xs">
                                                                        Assign
                                                                    </button>
                                                                    {req.status !== 'closed' && (
                                                                        <button className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium rounded-lg transition-colors border border-gray-200 text-xs hidden md:block">
                                                                            Contacted
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="4" className="px-6 py-8 text-center text-gray-400">
                                                            No recent requests found.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Recent Activity Feed */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col">
                                <div className="p-6 border-b border-gray-100 flex items-center gap-2 shrink-0">
                                    <Activity className="w-5 h-5 text-blue-500" />
                                    <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
                                </div>
                                <div className="p-6 flex-1 overflow-y-auto custom-scrollbar max-h-[600px] xl:max-h-[800px]">
                                    {recentActivity.length > 0 ? (
                                        <div className="relative border-l-2 border-dashed border-gray-200 ml-3 space-y-8 pb-4">
                                            {recentActivity.map((activity, index) => (
                                                <div key={`${activity._id}-${index}`} className="relative pl-6">
                                                    {/* Timeline marker */}
                                                    <span className="absolute -left-[11px] top-1 w-5 h-5 rounded-full bg-white border-2 border-blue-500 flex items-center justify-center">
                                                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                                    </span>
                                                    
                                                    <div className="-mt-1">
                                                        <h3 className="font-bold text-gray-900 text-sm">
                                                            {activity.title}
                                                        </h3>
                                                        <p className="text-gray-500 text-sm mt-0.5 leading-relaxed">
                                                            {activity.description}
                                                        </p>
                                                        <span className="inline-flex items-center gap-1 text-xs text-gray-400 mt-2 font-medium">
                                                            <Clock className="w-3 h-3" /> {formatDate(activity.timestamp)}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-10">
                                            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <Activity className="w-6 h-6 text-gray-300" />
                                            </div>
                                            <p className="text-sm text-gray-500">No recent platform activity.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </>
                )}
        </div>
    );
};

// Helper Components
const StatCard = ({ title, value, icon: Icon, color, to }) => {
    const colorClasses = {
        blue:   'bg-blue-50 text-blue-600 border-blue-100',
        purple: 'bg-purple-50 text-purple-600 border-purple-100',
        green:  'bg-green-50 text-green-600 border-green-100',
        orange: 'bg-orange-50 text-orange-600 border-orange-100',
        pink:   'bg-pink-50 text-pink-600 border-pink-100',
    };

    const cardContent = (
        <>
            <div>
                <p className="text-sm font-semibold text-gray-500 mb-1">{title}</p>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">{value !== undefined ? value.toLocaleString() : '0'}</h3>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${colorClasses[color] || colorClasses.blue}`}>
                <Icon className="w-6 h-6" />
            </div>
        </>
    );

    const classes = "bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer block";

    if (to) {
        return (
            <Link to={to} className={classes}>
                {cardContent}
            </Link>
        );
    }

    return (
        <div className={classes}>
            {cardContent}
        </div>
    );
};

const QuickActionButton = ({ to, label, icon: Icon, color = 'purple' }) => {
    const baseColorMap = {
        purple: 'bg-purple-600 hover:bg-purple-700 ring-purple-500/30',
        blue: 'bg-blue-600 hover:bg-blue-700 ring-blue-500/30',
        green: 'bg-green-600 hover:bg-green-700 ring-green-500/30',
        orange: 'bg-orange-600 hover:bg-orange-700 ring-orange-500/30',
    };

    return (
        <Link 
            to={to} 
            className={`flex items-center justify-center gap-2 w-full py-2.5 px-4 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md focus:ring-4 ${baseColorMap[color]}`}
        >
            <Icon className="w-4 h-4" /> <span className="text-sm">{label}</span>
        </Link>
    );
};

const StatusBadge = ({ status }) => {
    const statusConfig = {
        'pending': { color: 'bg-yellow-50 text-yellow-700 border-yellow-200', label: 'Pending' },
        'in-review': { color: 'bg-blue-50 text-blue-700 border-blue-200', label: 'In Review' },
        'counselled': { color: 'bg-purple-50 text-purple-700 border-purple-200', label: 'Counselled' },
        'contacted': { color: 'bg-indigo-50 text-indigo-700 border-indigo-200', label: 'Contacted' },
        'closed': { color: 'bg-green-50 text-green-700 border-green-200', label: 'Closed' }
    };

    const config = statusConfig[status] || statusConfig['pending'];

    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${config.color}`}>
            {status === 'closed' && <CheckCircle2 className="w-3.5 h-3.5" />}
            {config.label}
        </span>
    );
};

export default AdminDashboard;
