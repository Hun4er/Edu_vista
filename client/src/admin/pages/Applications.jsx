import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import { 
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    User,
    MessageSquare,
    Building2,
    BookOpen
} from 'lucide-react';

const AdminApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState(null);

    const fetchApplications = async () => {
        try {
            const { data } = await API.get('/applications?limit=50');
            setApplications(data.applications);
        } catch (err) {
            toast.error('Failed to load applications');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleStatusUpdate = async (id, status) => {
        try {
            await API.patch(`/applications/${id}/status`, { status });
            toast.success(`Application marked as ${status}`);
            fetchApplications();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update status');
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
        <div className="pt-20 pb-12 w-full px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-dark-900 flex items-center gap-3">
                        <FileText className="w-8 h-8 text-purple-600" />
                        Student Applications
                    </h1>
                    <p className="text-dark-500 mt-1">Review and manage college applications submitted by students.</p>
                </div>

                <div className="bg-white rounded-2xl shadow-glass border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100 uppercase text-xs font-semibold text-gray-500">
                                    <th className="text-left py-4 px-6">Date</th>
                                    <th className="text-left py-4 px-6">Student Info</th>
                                    <th className="text-left py-4 px-6">Target College & Course</th>
                                    <th className="text-left py-4 px-6">Message</th>
                                    <th className="text-left py-4 px-6">Status</th>
                                    <th className="text-right py-4 px-6">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {applications.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="py-12 text-center text-gray-400">
                                            No applications found.
                                        </td>
                                    </tr>
                                ) : (
                                    applications.map((app) => (
                                        <tr key={app._id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="py-4 px-6 text-sm text-gray-500 whitespace-nowrap">
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {new Date(app.createdAt).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex flex-col gap-1">
                                                    <div className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                                        <User className="w-4 h-4 text-purple-500" />
                                                        {app.student?.name || 'Unknown User'}
                                                    </div>
                                                    <div className="text-xs text-gray-500 flex items-center gap-1.5 pl-[22px]">
                                                        {app.student?.email}
                                                    </div>
                                                    <div className="text-xs text-gray-500 flex items-center gap-1.5 pl-[22px]">
                                                        {app.phone}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex flex-col gap-1">
                                                    <div className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                                                        <Building2 className="w-4 h-4 text-blue-500" />
                                                        {app.college?.name || 'College Deleted'}
                                                    </div>
                                                    <div className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md inline-flex self-start mt-1 items-center gap-1">
                                                        <BookOpen className="w-3.5 h-3.5" />
                                                        {app.course}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 max-w-[200px]">
                                                {app.message ? (
                                                    <button 
                                                        onClick={() => setSelectedMessage(app.message)}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-100"
                                                    >
                                                        <MessageSquare className="w-3.5 h-3.5" /> View Message
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-gray-400 italic">No message provided</span>
                                                )}
                                            </td>
                                            <td className="py-4 px-6">
                                                <StatusBadge status={app.status} />
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center justify-end gap-2">
                                                    {app.status === 'pending' && (
                                                        <>
                                                            <button 
                                                                onClick={() => handleStatusUpdate(app._id, 'approved')}
                                                                title="Approve"
                                                                className="p-2 text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                                                            >
                                                                <CheckCircle className="w-5 h-5" />
                                                            </button>
                                                            <button 
                                                                onClick={() => handleStatusUpdate(app._id, 'rejected')}
                                                                title="Reject"
                                                                className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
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

            {/* Message Modal */}
            {selectedMessage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 overflow-hidden animate-slide-up">
                        <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
                            <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-purple-600" /> Student Message
                            </h3>
                            <button 
                                onClick={() => setSelectedMessage(null)}
                                className="text-gray-400 hover:text-gray-600 transition-colors w-8 h-8 flex justify-center items-center bg-gray-50 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>
                        <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100 leading-relaxed whitespace-pre-wrap">
                            {selectedMessage}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminApplications;
