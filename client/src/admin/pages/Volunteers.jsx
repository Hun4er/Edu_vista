import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import { 
    UserCheck, 
    XCircle, 
    CheckCircle2, 
    Star, 
    UserPlus, 
    Clock, 
    MessageSquare, 
    Building2,
    CheckCircle
} from 'lucide-react';

const AdminVolunteers = () => {
    const [volunteers, setVolunteers] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMotivation, setSelectedMotivation] = useState(null);

    const fetchData = async () => {
        try {
            const [usersRes, appsRes] = await Promise.all([
                API.get('/users'),
                API.get('/admin/volunteer-applications')
            ]);
            
            // Filter strictly for volunteers
            setVolunteers(usersRes.data.filter(u => u.role === 'volunteer'));
            setApplications(appsRes.data.filter(app => app.status === 'pending'));
        } catch (err) {
            toast.error('Failed to fetch volunteer data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleToggleApproval = async (id, name, isCurrentlyApproved) => {
        const action = isCurrentlyApproved ? 'Revoke Approval' : 'Approve';
        if (!window.confirm(`Are you sure you want to ${action} volunteer "${name}"?`)) return;
        
        try {
            await API.put(`/admin/volunteers/${id}/approve`);
            toast.success(`Volunteer status updated successfully`);
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Action failed');
        }
    };

    const handleApplicationAction = async (id, action) => {
        try {
            await API.patch(`/admin/volunteer-applications/${id}/${action}`);
            toast.success(`Application ${action === 'approve' ? 'approved' : 'rejected'}`);
            fetchData();
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full">
            <div className="max-w-7xl mx-auto">
                <div className="mb-10">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                        <UserCheck className="text-purple-600 w-8 h-8" />
                        Volunteer Management
                    </h1>
                    <p className="text-gray-500 mt-1">Manage active mentors and review new volunteer requests.</p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                    {/* Main Content: Active Volunteers (3/4 width) */}
                    <div className="xl:col-span-3 space-y-6">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                                Active Mentors
                                <span className="text-xs font-medium bg-gray-100 text-gray-500 px-2.5 py-0.5 rounded-full">
                                    {volunteers.length}
                                </span>
                            </h2>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-gray-600">
                                    <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">Volunteer Info</th>
                                            <th className="px-6 py-4 hidden sm:table-cell">Contact</th>
                                            <th className="px-6 py-4">Ratings</th>
                                            <th className="px-6 py-4 text-center">Status</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {volunteers.length > 0 ? (
                                            volunteers.map((v) => (
                                                <tr key={v._id} className="hover:bg-gray-50/20 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm text-white font-bold">
                                                                {v.name?.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-gray-900">{v.name}</div>
                                                                <div className="text-[10px] text-gray-400 font-medium uppercase">{v.role}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 hidden sm:table-cell">
                                                        <div className="font-medium text-gray-800">{v.email}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-1 font-bold text-gray-900">
                                                            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                                                            {v.volunteerRating?.toFixed(1) || 'N/A'}
                                                            <span className="text-gray-400 text-xs ml-1 font-medium">({v.totalRatings || 0})</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border ${v.isApprovedVolunteer ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                                                            {v.isApprovedVolunteer ? 'APPROVED' : 'PENDING'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button
                                                            onClick={() => handleToggleApproval(v._id, v.name, v.isApprovedVolunteer)}
                                                            className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all border shadow-sm ${v.isApprovedVolunteer ? 'bg-white border-red-200 text-red-600 hover:bg-red-50' : 'bg-green-600 border-transparent text-white hover:bg-green-700'}`}
                                                        >
                                                            {v.isApprovedVolunteer ? 'REVOKE' : 'APPROVE'}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                                    No active volunteers found in the system.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar section: Pending Applications (1/4 width) */}
                    <div className="xl:col-span-1 border-l-0 xl:border-l xl:pl-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <UserPlus className="w-5 h-5 text-purple-500" />
                                New Requests
                                {applications.length > 0 && (
                                    <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                                )}
                            </h2>
                            <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                                {applications.length} PENDING
                            </span>
                        </div>

                        <div className="space-y-4 max-h-[calc(100vh-250px)] overflow-y-auto pr-2 custom-scrollbar">
                            {applications.length === 0 ? (
                                <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                    <p className="text-xs text-gray-400">No new applications</p>
                                </div>
                            ) : (
                                applications.map((app) => (
                                    <div key={app._id} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-all group">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-xs font-bold text-purple-600 capitalize">
                                                    {app.user?.name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900 line-clamp-1">{app.user?.name}</p>
                                                    <p className="text-[10px] text-gray-400 flex items-center gap-1">
                                                        <Clock className="w-3 h-3" /> {new Date(app.submittedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2 mb-4">
                                            <div className="flex items-center gap-2 text-[11px] text-gray-600 bg-gray-50 p-2 rounded-lg">
                                                <Building2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                                <span className="font-medium line-clamp-1">{app.college?.name}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-1.5 rounded-lg border border-purple-100">
                                                <span>{app.course}</span>
                                                <span className="text-gray-300">•</span>
                                                <span>{app.year}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button 
                                                onClick={() => setSelectedMotivation(app.details)}
                                                className="flex-1 py-2 text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-100"
                                            >
                                                VIEW REASON
                                            </button>
                                            <div className="flex gap-1.5">
                                                <button 
                                                    onClick={() => handleApplicationAction(app._id, 'approve')}
                                                    className="p-2 text-white bg-green-600 hover:bg-green-700 rounded-lg shadow-sm transition-all"
                                                    title="Approve"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleApplicationAction(app._id, 'reject')}
                                                    className="p-2 text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-all"
                                                    title="Reject"
                                                >
                                                    <XCircle className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Motivation Modal */}
            {selectedMotivation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 animate-slide-up border border-white/20">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-purple-600" />
                                Motivation
                            </h3>
                            <button onClick={() => setSelectedMotivation(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                ✕
                            </button>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100 italic">
                            "{selectedMotivation}"
                        </p>
                        <button 
                            onClick={() => setSelectedMotivation(null)}
                            className="w-full mt-6 py-3 bg-gray-900 text-white text-xs font-bold rounded-xl hover:bg-gray-800 transition-all"
                        >
                            CLOSE
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminVolunteers;
