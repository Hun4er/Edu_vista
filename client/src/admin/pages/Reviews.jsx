import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';

const ReviewColleges = () => {
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [expanded, setExpanded] = useState(null);

    const fetchColleges = async () => {
        try {
            const { data } = await API.get(`/colleges?status=${filter}&limit=50`);
            setColleges(data.colleges);
        } catch (err) {
            toast.error('Failed to fetch colleges');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchColleges();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter]);

    const handleApprove = async (id) => {
        try {
            await API.put(`/colleges/${id}/approve`);
            toast.success('✅ College approved and now live!');
            setColleges(prev => prev.filter(c => c._id !== id));
        } catch (err) {
            toast.error('Failed to approve college');
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Are you sure you want to reject this college submission?')) return;
        try {
            await API.put(`/colleges/${id}/reject`);
            toast.success('College rejected');
            setColleges(prev => prev.filter(c => c._id !== id));
        } catch (err) {
            toast.error('Failed to reject college');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Permanently delete this college submission?')) return;
        try {
            await API.delete(`/colleges/${id}`);
            toast.success('College deleted');
            setColleges(prev => prev.filter(c => c._id !== id));
        } catch (err) {
            toast.error('Failed to delete');
        }
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    return (
        <div className="pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-dark-900">
                            📋 Review <span className="gradient-text">College Submissions</span>
                        </h1>
                        <p className="text-dark-500 mt-1">
                            {filter === 'pending'
                                ? `${colleges.length} college${colleges.length !== 1 ? 's' : ''} waiting for your review`
                                : `${colleges.length} ${filter} college${colleges.length !== 1 ? 's' : ''}`}
                        </p>
                    </div>
                    {/* Filter tabs */}
                    <div className="flex items-center bg-dark-50 rounded-xl p-1 border border-dark-100">
                        {['pending', 'approved', 'rejected'].map(s => (
                            <button
                                key={s}
                                onClick={() => setFilter(s)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${filter === s
                                    ? s === 'pending' ? 'bg-amber-100 text-amber-800 shadow-sm'
                                        : s === 'approved' ? 'bg-emerald-100 text-emerald-800 shadow-sm'
                                            : 'bg-red-100 text-red-800 shadow-sm'
                                    : 'text-dark-500 hover:text-dark-700'
                                    }`}
                            >
                                {s === 'pending' ? '⏳ ' : s === 'approved' ? '✅ ' : '❌ '}{s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Empty State */}
                {colleges.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-glass border border-dark-100">
                        <p className="text-4xl mb-3">{filter === 'pending' ? '🎉' : '📭'}</p>
                        <h3 className="text-lg font-bold text-dark-700 mb-1">
                            {filter === 'pending' ? 'All caught up!' : `No ${filter} colleges`}
                        </h3>
                        <p className="text-sm text-dark-500">
                            {filter === 'pending' ? 'No colleges pending review right now.' : `There are no ${filter} colleges to show.`}
                        </p>
                    </div>
                )}

                {/* College Cards */}
                <div className="space-y-4">
                    {colleges.map(college => (
                        <div key={college._id} className="bg-white rounded-2xl shadow-glass border border-dark-100 overflow-hidden transition-all hover:shadow-glass-lg">
                            <div className="p-5 sm:p-6">
                                <div className="flex flex-col sm:flex-row gap-4">
                                    {/* Image */}
                                    <div className="flex-shrink-0">
                                        <img
                                            src={college.image || 'https://images.unsplash.com/photo-1562774053-701939374585?w=400'}
                                            alt={college.name}
                                            className="w-full sm:w-40 h-28 object-cover rounded-xl"
                                        />
                                    </div>

                                    {/* Details */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="text-lg font-bold text-dark-900 line-clamp-1">{college.name}</h3>
                                                <p className="text-sm text-dark-500 mt-0.5">📍 {college.location}</p>
                                            </div>
                                            <span className={`flex-shrink-0 px-3 py-1 text-xs font-bold rounded-full capitalize ${college.status === 'pending' ? 'bg-amber-100 text-amber-800'
                                                : college.status === 'approved' ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-red-100 text-red-800'
                                                }`}>
                                                {college.status}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                                            <span className="text-dark-600">💰 ₹{college.fees?.toLocaleString('en-IN')}/yr</span>
                                            <span className="text-amber-600">★ {college.rating}</span>
                                            <span className="text-dark-500">📚 {college.courses?.length} courses</span>
                                        </div>

                                        {college.submittedBy && (
                                            <p className="text-xs text-dark-400 mt-2">
                                                Submitted by <span className="font-medium text-dark-600">{college.submittedBy.name}</span>
                                                {' '}({college.submittedBy.email})
                                                {' · '}{new Date(college.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                        )}

                                        {/* Expand/Collapse */}
                                        <button
                                            onClick={() => setExpanded(expanded === college._id ? null : college._id)}
                                            className="text-xs text-primary-600 font-medium mt-2 hover:underline"
                                        >
                                            {expanded === college._id ? '▲ Hide details' : '▼ Show details'}
                                        </button>

                                        {expanded === college._id && (
                                            <div className="mt-3 p-4 bg-dark-50 rounded-xl text-sm space-y-2 animate-fade-in">
                                                <p className="text-dark-600"><strong>Description:</strong> {college.description}</p>
                                                <p className="text-dark-600"><strong>Courses:</strong> {college.courses?.join(', ')}</p>
                                                {college.virtualTourLink && (
                                                    <p className="text-dark-600"><strong>Tour Link:</strong>{' '}
                                                        <a href={college.virtualTourLink} target="_blank" rel="noreferrer" className="text-primary-600 underline">{college.virtualTourLink}</a>
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Action buttons */}
                                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-dark-100">
                                    {college.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => handleApprove(college._id)}
                                                className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 shadow-sm hover:shadow-md transition-all"
                                            >
                                                ✅ Approve
                                            </button>
                                            <button
                                                onClick={() => handleReject(college._id)}
                                                className="px-5 py-2 text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 transition-all"
                                            >
                                                ❌ Reject
                                            </button>
                                        </>
                                    )}
                                    {college.status === 'rejected' && (
                                        <button
                                            onClick={() => handleApprove(college._id)}
                                            className="px-5 py-2 text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-all"
                                        >
                                            ↩ Approve Instead
                                        </button>
                                    )}
                                    {college.status === 'approved' && (
                                        <Link
                                            to={`/colleges/${college._id}`}
                                            className="px-5 py-2 text-sm font-semibold text-primary-700 bg-primary-50 border border-primary-200 rounded-xl hover:bg-primary-100 transition-all"
                                        >
                                            🔍 View Live Page
                                        </Link>
                                    )}
                                    <button
                                        onClick={() => handleDelete(college._id)}
                                        className="ml-auto px-4 py-2 text-sm font-medium text-dark-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                    >
                                        🗑 Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ReviewColleges;
