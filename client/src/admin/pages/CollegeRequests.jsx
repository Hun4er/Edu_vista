import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { Building2, CheckCircle, XCircle, Search, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const CollegeRequests = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const { data } = await API.get('/admin/colleges/pending');
            setRequests(data);
        } catch (error) {
            toast.error('Failed to load college requests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">College Requests</h1>
                    <p className="text-gray-500">Review and approve college submissions from volunteers.</p>
                </div>
                <div className="bg-amber-50 text-amber-700 px-4 py-2 rounded-xl font-medium border border-amber-100 flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    {requests.length} Pending
                </div>
            </div>

            {requests.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl shadow-sm border border-gray-100">
                    <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">No Pending Requests</h2>
                    <p className="text-gray-500">All volunteer submissions have been reviewed.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-600">
                            <thead className="bg-gray-50 text-gray-900 text-xs uppercase font-bold border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4">College</th>
                                    <th className="px-6 py-4">Submitted By</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {requests.map((college) => (
                                    <tr key={college._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden">
                                                    <img src={college.image} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1562774053-701939374585?w=800' }} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 line-clamp-1">{college.name}</p>
                                                    <p className="text-xs text-gray-500">{college.location}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {college.submittedBy ? (
                                                <div>
                                                    <p className="font-medium text-gray-900">{college.submittedBy.name}</p>
                                                    <p className="text-xs text-gray-500">{college.submittedBy.email}</p>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">Unknown Volunteer</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {new Date(college.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    to={`/admin/college/${college._id}`}
                                                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg font-medium transition-colors"
                                                >
                                                    View Details
                                                    <ArrowRight className="w-4 h-4" />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CollegeRequests;
