import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import { Headset, Phone, CheckCircle, RefreshCcw, UserPlus, ArrowRight } from 'lucide-react';

const AdminCounselling = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRequests = async () => {
        try {
            const { data } = await API.get('/admin/counselling-requests');
            setRequests(data);
        } catch (err) {
            toast.error('Failed to fetch counselling requests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchRequests(); }, []);

    const updateStatus = async (id, newStatus) => {
        try {
            await API.put(`/admin/counselling-requests/${id}`, { status: newStatus });
            toast.success(`Request marked as ${newStatus}`);
            fetchRequests();
        } catch (err) {
            toast.error('Failed to update request');
        }
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    const pendingCount = requests.filter(r => r.status === 'pending').length;

    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full">
            <div className="max-w-7xl mx-auto">
                
                <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <Headset className="text-orange-500 w-8 h-8" />
                            Counselling Requests
                        </h1>
                        <p className="text-gray-500 mt-1">{requests.length} queries submitted — {pendingCount} requiring immediate contact.</p>
                    </div>
                    <button onClick={fetchRequests} className="px-4 py-2 bg-white border border-gray-200 shadow-sm rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        <RefreshCcw className="w-4 h-4" /> Refresh
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    {requests.length > 0 ? (
                        requests.map((req) => (
                            <div key={req._id} className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 sm:p-6 flex flex-col md:flex-row gap-6">
                                
                                <div className="flex-1 space-y-4">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">{req.fullName}</h3>
                                            <p className="text-sm font-medium text-gray-500 flex items-center gap-1.5 mt-1">
                                                <Phone className="w-3.5 h-3.5" /> {req.phone} • {req.email}
                                            </p>
                                        </div>
                                        <StatusBadge status={req.status} />
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Target College</p>
                                            <p className="text-sm font-semibold text-gray-800">{req.college?.name || 'Not Specified'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Course Iterest</p>
                                            <p className="text-sm font-semibold text-gray-800">{req.course}</p>
                                        </div>
                                    </div>

                                    {req.message && (
                                        <div className="text-sm text-gray-600 bg-white border border-gray-100 rounded-lg p-4">
                                            <span className="font-semibold text-gray-700 block mb-1">Student Message:</span>
                                            {req.message}
                                        </div>
                                    )}
                                    
                                    <div className="text-xs text-gray-400 font-medium">
                                        Submitted on {new Date(req.createdAt).toLocaleDateString()}
                                    </div>
                                </div>

                                {/* Action Controls */}
                                <div className="md:w-48 flex flex-col gap-3 shrink-0 border-t md:border-t-0 md:border-l border-gray-200 pt-5 md:pt-0 md:pl-6 justify-center">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center md:text-left mb-1">Counselling CRM</p>
                                    
                                    <a 
                                        href={`/admin/counselling/${req._id}`}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl text-sm font-bold transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
                                    >
                                        View Details
                                    </a>

                                    <div className="flex items-center gap-2 justify-center md:justify-start text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">
                                        <span className={`w-1.5 h-1.5 rounded-full ${req.urgency === 'high' ? 'bg-red-500' : req.urgency === 'medium' ? 'bg-orange-500' : 'bg-blue-500'}`}></span>
                                        Urgency: {req.urgency || 'medium'}
                                    </div>
                                </div>

                            </div>
                        ))
                    ) : (
                        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
                            <Headset className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <h3 className="text-lg font-bold text-gray-900 mb-1">No requests yet</h3>
                            <p className="text-gray-500 text-sm">Counselling inquiries submitted by users will appear here.</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

// UI Elements
const StatusBadge = ({ status }) => {
    const statusConfig = {
        'new': 'bg-blue-50 text-blue-700 border-blue-200',
        'assigned': 'bg-indigo-50 text-indigo-700 border-indigo-200',
        'contacted': 'bg-yellow-50 text-yellow-700 border-yellow-200',
        'interested': 'bg-purple-50 text-purple-700 border-purple-200',
        'not_interested': 'bg-red-50 text-red-700 border-red-200',
        'converted': 'bg-emerald-50 text-emerald-700 border-emerald-200',
        'closed': 'bg-gray-50 text-gray-700 border-gray-200'
    };

    const config = statusConfig[status] || statusConfig['pending'];

    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${config} uppercase tracking-wider`}>
            {status === 'closed' && <CheckCircle className="w-3.5 h-3.5" />}
            {status}
        </span>
    );
};

export default AdminCounselling;
