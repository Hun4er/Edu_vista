import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import { 
    UserPlus, 
    CheckCircle, 
    XCircle, 
    Clock, 
    User, 
    MessageSquare, 
    Building2, 
    BookOpen,
    GraduationCap,
    Calendar
} from 'lucide-react';

const VolunteerApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMotivation, setSelectedMotivation] = useState(null);

    const fetchApplications = async () => {
        try {
            const { data } = await API.get('/admin/volunteer-applications');
            setApplications(data);
        } catch (err) {
            toast.error('Failed to load volunteer applications');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleAction = async (id, action) => {
        const confirmMsg = action === 'approve' 
            ? 'Are you sure you want to approve this volunteer? They will be promoted to the Volunteer role.' 
            : 'Are you sure you want to reject this application?';
            
        if (!window.confirm(confirmMsg)) return;

        try {
            await API.patch(`/admin/volunteer-applications/${id}/${action}`);
            toast.success(`Application ${action === 'approve' ? 'approved' : 'rejected'} successfully`);
            fetchApplications();
        } catch (err) {
            toast.error(err.response?.data?.message || `Failed to ${action} application`);
        }
    };

    const StatusBadge = ({ status }) => {
        const config = {
            'pending': 'bg-yellow-50 text-yellow-700 border-yellow-200',
            'approved': 'bg-green-50 text-green-700 border-green-200',
            'rejected': 'bg-red-50 text-red-700 border-red-200',
        }[status] || 'bg-gray-50 text-gray-700 border-gray-200';

        return (
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border capitalize ${config}`}>
                {status}
            </span>
        );
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                        <UserPlus className="w-8 h-8 text-purple-600" />
                        Volunteer Applications
                    </h1>
                    <p className="text-gray-500 mt-1">Review and approve students who want to become campus mentors.</p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-600 border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 uppercase text-[10px] font-bold text-gray-400 tracking-wider">
                                    <th className="py-4 px-6">Applied Date</th>
                                    <th className="py-4 px-6">Student Info</th>
                                    <th className="py-4 px-6">College & Academics</th>
                                    <th className="py-4 px-6">Motivation</th>
                                    <th className="py-4 px-6">Status</th>
                                    <th className="py-4 px-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {applications.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="py-12 text-center text-gray-400 font-medium">
                                            No pending volunteer applications found.
                                        </td>
                                    </tr>
                                ) : (
                                    applications.map((app) => (
                                        <tr key={app._id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="py-4 px-6 text-xs text-gray-500 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 font-medium">
                                                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                                                    {new Date(app.submittedAt).toLocaleDateString(undefined, { 
                                                        year: 'numeric', 
                                                        month: 'short', 
                                                        day: 'numeric' 
                                                    })}
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex flex-col gap-0.5">
                                                    <div className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                                        <User className="w-4 h-4 text-purple-500" />
                                                        {app.user?.name || 'Unknown User'}
                                                    </div>
                                                    <div className="text-xs text-gray-500 pl-5">
                                                        {app.user?.email}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex flex-col gap-1.5">
                                                    <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                                                        <Building2 className="w-3.5 h-3.5 text-blue-500" />
                                                        {app.college?.name || 'College Data Missing'}
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        <span className="text-[10px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md font-bold flex items-center gap-1 border border-purple-100">
                                                            <GraduationCap className="w-3 h-3" /> {app.course}
                                                        </span>
                                                        <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-bold flex items-center gap-1 border border-blue-100">
                                                            <Calendar className="w-3 h-3" /> {app.year}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <button 
                                                    onClick={() => setSelectedMotivation(app.details)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-all border border-indigo-100"
                                                >
                                                    <MessageSquare className="w-3.5 h-3.5" /> View Reason
                                                </button>
                                            </td>
                                            <td className="py-4 px-6">
                                                <StatusBadge status={app.status} />
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center justify-end gap-2">
                                                    {app.status === 'pending' && (
                                                        <>
                                                            <button 
                                                                onClick={() => handleAction(app._id, 'approve')}
                                                                title="Approve & Promote"
                                                                className="p-2 text-green-600 bg-green-50 hover:bg-green-600 hover:text-white rounded-xl transition-all shadow-sm border border-green-100"
                                                            >
                                                                <CheckCircle className="w-5 h-5" />
                                                            </button>
                                                            <button 
                                                                onClick={() => handleAction(app._id, 'reject')}
                                                                title="Reject Application"
                                                                className="p-2 text-red-600 bg-red-50 hover:bg-red-600 hover:text-white rounded-xl transition-all shadow-sm border border-red-100"
                                                            >
                                                                <XCircle className="w-5 h-5" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Motivation Modal */}
            {selectedMotivation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 animate-slide-up border border-white/20">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-xl text-gray-900 flex items-center gap-3">
                                <span className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-xl">💡</span>
                                Motivation Statement
                            </h3>
                            <button 
                                onClick={() => setSelectedMotivation(null)}
                                className="text-gray-400 hover:text-gray-600 transition-colors w-10 h-10 flex justify-center items-center bg-gray-50 rounded-xl"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="bg-gray-50/80 p-6 rounded-2xl border border-gray-100/50 relative">
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 rounded-l-2xl" />
                            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap font-medium">
                                {selectedMotivation}
                            </p>
                        </div>
                        <div className="mt-8 flex justify-end">
                            <button 
                                onClick={() => setSelectedMotivation(null)}
                                className="px-6 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-800 transition-all"
                            >
                                Close Modal
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VolunteerApplications;
