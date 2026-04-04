import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatsCard from '../components/StatsCard';
import Loader from '../components/Loader';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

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

    const pending = applications.filter((a) => a.status === 'pending').length;
    const approved = applications.filter((a) => a.status === 'approved').length;
    const rejected = applications.filter((a) => a.status === 'rejected').length;

    if (loading) return <div className="pt-20"><Loader /></div>;

    return (
        <div className="pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-dark-900">
                        Welcome back, <span className="gradient-text">{user?.name}</span> 👋
                    </h1>
                    <p className="text-dark-500 mt-1">Here&apos;s an overview of your applications</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <StatsCard icon="📝" label="Total Applications" value={applications.length} color="primary" />
                    <StatsCard icon="⏳" label="Pending" value={pending} color="amber" />
                    <StatsCard icon="✅" label="Approved" value={approved} color="green" />
                    <StatsCard icon="❌" label="Rejected" value={rejected} color="red" />
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Link to="/colleges" className="group p-5 bg-white rounded-2xl border border-dark-100 shadow-glass hover:shadow-glass-lg transition-all hover:-translate-y-1">
                        <span className="text-2xl mb-2 block">🏛️</span>
                        <h3 className="font-bold text-dark-900 group-hover:text-primary-600 transition-colors">Browse Colleges</h3>
                        <p className="text-sm text-dark-500 mt-1">Explore and apply to top colleges</p>
                    </Link>
                    <Link to="/student/applications" className="group p-5 bg-white rounded-2xl border border-dark-100 shadow-glass hover:shadow-glass-lg transition-all hover:-translate-y-1">
                        <span className="text-2xl mb-2 block">📋</span>
                        <h3 className="font-bold text-dark-900 group-hover:text-primary-600 transition-colors">My Applications</h3>
                        <p className="text-sm text-dark-500 mt-1">Track your application statuses</p>
                    </Link>
                    <Link to="/student/profile" className="group p-5 bg-white rounded-2xl border border-dark-100 shadow-glass hover:shadow-glass-lg transition-all hover:-translate-y-1">
                        <span className="text-2xl mb-2 block">👤</span>
                        <h3 className="font-bold text-dark-900 group-hover:text-primary-600 transition-colors">My Profile</h3>
                        <p className="text-sm text-dark-500 mt-1">View and manage your account</p>
                    </Link>
                    {!(user?.role === 'volunteer' || user?.isApprovedVolunteer) && (
                        <Link to="/become-volunteer" className="group p-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100 shadow-glass hover:shadow-glass-lg transition-all hover:-translate-y-1">
                            <span className="text-2xl mb-2 block">🤝</span>
                            <h3 className="font-bold text-emerald-900 group-hover:text-emerald-700 transition-colors">Become a Volunteer</h3>
                            <p className="text-sm text-emerald-600 mt-1">Help others & join the community</p>
                        </Link>
                    )}
                </div>

                {/* Recent Applications */}
                <div className="bg-white rounded-2xl shadow-glass border border-dark-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-dark-900">Recent Applications</h2>
                        <Link to="/student/applications" className="text-sm text-primary-600 font-medium hover:underline">View all →</Link>
                    </div>
                    {applications.length === 0 ? (
                        <div className="text-center py-10">
                            <p className="text-4xl mb-3">📭</p>
                            <p className="text-dark-500">No applications yet.</p>
                            <Link to="/colleges" className="btn-primary mt-4 inline-flex !text-sm">Browse Colleges</Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead><tr className="border-b border-dark-100">
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500">College</th>
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500">Course</th>
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500">Status</th>
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500">Date</th>
                                </tr></thead>
                                <tbody>
                                    {applications.slice(0, 5).map((app) => (
                                        <tr key={app._id} className="border-b border-dark-50 hover:bg-dark-50 transition-colors">
                                            <td className="py-3 px-4 text-sm font-medium text-dark-700">{app.college?.name || 'N/A'}</td>
                                            <td className="py-3 px-4 text-sm text-dark-600">{app.course}</td>
                                            <td className="py-3 px-4">
                                                <span className={`badge-${app.status}`}>{app.status}</span>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-dark-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
