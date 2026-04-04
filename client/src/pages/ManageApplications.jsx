import { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';

const ManageApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchApps = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.set('page', page);
            params.set('limit', '15');
            if (filter) params.set('status', filter);
            const { data } = await API.get(`/applications?${params.toString()}`);
            setApplications(data.applications);
            setTotalPages(data.totalPages);
        } catch (err) {
            toast.error('Failed to fetch applications');
        } finally {
            setLoading(false);
        }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { fetchApps(); }, [page, filter]);

    const updateStatus = async (id, status) => {
        try {
            await API.patch(`/applications/${id}/status`, { status });
            toast.success(`Application ${status}`);
            fetchApps();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        }
    };

    return (
        <div className="pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-dark-900">Manage Applications</h1>
                        <p className="text-dark-500 mt-1">Review and manage student applications</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                        {['', 'pending', 'approved', 'rejected'].map((f) => (
                            <button
                                key={f}
                                onClick={() => { setFilter(f); setPage(1); }}
                                className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${filter === f
                                        ? 'bg-primary-600 text-white shadow-md'
                                        : 'bg-white text-dark-600 border border-dark-200 hover:bg-dark-50'
                                    }`}
                            >
                                {f || 'All'}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <Loader />
                ) : applications.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-glass border border-dark-100">
                        <p className="text-5xl mb-4">📭</p>
                        <h3 className="text-xl font-bold text-dark-700 mb-2">No applications found</h3>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-glass border border-dark-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead><tr className="bg-dark-50 border-b border-dark-100">
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500">Student</th>
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500 hidden md:table-cell">College</th>
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500 hidden sm:table-cell">Course</th>
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500">Status</th>
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500 hidden lg:table-cell">Date</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-dark-500">Actions</th>
                                </tr></thead>
                                <tbody>
                                    {applications.map((app) => (
                                        <tr key={app._id} className="border-b border-dark-50 hover:bg-dark-50 transition-colors">
                                            <td className="py-3 px-4">
                                                <p className="text-sm font-medium text-dark-700">{app.student?.name}</p>
                                                <p className="text-xs text-dark-400">{app.student?.email}</p>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-dark-600 hidden md:table-cell">{app.college?.name}</td>
                                            <td className="py-3 px-4 text-sm text-dark-600 hidden sm:table-cell">{app.course}</td>
                                            <td className="py-3 px-4">
                                                <span className={`badge-${app.status}`}>{app.status}</span>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-dark-500 hidden lg:table-cell">
                                                {new Date(app.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    {app.status !== 'approved' && (
                                                        <button
                                                            onClick={() => updateStatus(app._id, 'approved')}
                                                            className="px-2.5 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors"
                                                        >
                                                            Approve
                                                        </button>
                                                    )}
                                                    {app.status !== 'rejected' && (
                                                        <button
                                                            onClick={() => updateStatus(app._id, 'rejected')}
                                                            className="px-2.5 py-1.5 text-xs font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                                                        >
                                                            Reject
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-6">
                        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                            className="px-4 py-2 text-sm font-medium rounded-xl border border-dark-200 hover:bg-dark-50 disabled:opacity-50 transition-all">
                            ← Prev
                        </button>
                        <span className="text-sm text-dark-500">Page {page} of {totalPages}</span>
                        <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                            className="px-4 py-2 text-sm font-medium rounded-xl border border-dark-200 hover:bg-dark-50 disabled:opacity-50 transition-all">
                            Next →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageApplications;
