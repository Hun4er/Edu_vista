import { useState, useEffect } from 'react';
import API from '../api/axios';
import Loader from '../components/Loader';

const MyApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const fetchApps = async () => {
            try {
                const { data } = await API.get('/applications/my');
                setApplications(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchApps();
    }, []);

    const filtered = filter === 'all' ? applications : applications.filter((a) => a.status === filter);

    if (loading) return <div className="pt-20"><Loader /></div>;

    return (
        <div className="pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-dark-900">My Applications</h1>
                        <p className="text-dark-500 mt-1">{applications.length} total applications</p>
                    </div>
                    <div className="flex gap-2">
                        {['all', 'pending', 'approved', 'rejected'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${filter === f
                                        ? 'bg-primary-600 text-white shadow-md'
                                        : 'bg-white text-dark-600 border border-dark-200 hover:bg-dark-50'
                                    }`}
                            >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-glass border border-dark-100">
                        <p className="text-5xl mb-4">📭</p>
                        <h3 className="text-xl font-bold text-dark-700 mb-2">No applications found</h3>
                        <p className="text-dark-500">
                            {filter === 'all' ? "You haven't applied to any colleges yet." : `No ${filter} applications.`}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {filtered.map((app) => (
                            <div key={app._id} className="bg-white rounded-2xl shadow-glass border border-dark-100 p-5 sm:p-6 flex flex-col sm:flex-row gap-4 hover:shadow-glass-lg transition-all">
                                {/* College image */}
                                <div className="w-full sm:w-24 h-32 sm:h-24 rounded-xl overflow-hidden flex-shrink-0">
                                    <img
                                        src={app.college?.image || 'https://images.unsplash.com/photo-1562774053-701939374585?w=400'}
                                        alt={app.college?.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                {/* Details */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                        <div>
                                            <h3 className="text-lg font-bold text-dark-900">{app.college?.name || 'Unknown College'}</h3>
                                            <p className="text-sm text-dark-500">{app.college?.location}</p>
                                        </div>
                                        <span className={`badge-${app.status} self-start`}>{app.status}</span>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-dark-600">
                                        <span>📚 {app.course}</span>
                                        <span>📱 {app.phone}</span>
                                        <span>📅 {new Date(app.createdAt).toLocaleDateString()}</span>
                                        {app.college?.fees && <span>💰 ₹{app.college.fees.toLocaleString('en-IN')}/yr</span>}
                                    </div>
                                    {app.message && (
                                        <p className="mt-2 text-sm text-dark-500 bg-dark-50 rounded-lg px-3 py-2">&quot;{app.message}&quot;</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyApplications;
