import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { 
    Clock, Building2, MapPin, Users, CheckCircle, XCircle, ArrowLeft, Trophy, DollarSign, BookOpen, UserCircle 
} from 'lucide-react';

const CollegePreview = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [college, setCollege] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        const fetchCollege = async () => {
            try {
                setLoading(true);
                const { data } = await API.get(`/colleges/${id}`);
                setCollege(data);
            } catch (error) {
                toast.error('Failed to load college details');
                navigate('/admin/college-requests');
            } finally {
                setLoading(false);
            }
        };
        fetchCollege();
    }, [id, navigate]);

    const handleApprove = async () => {
        if (!window.confirm('Are you sure you want to approve this college? It will become active on the platform.')) return;
        try {
            setActionLoading(true);
            await API.patch(`/admin/college/${id}/approve`);
            toast.success('College approved successfully!');
            navigate('/admin/college-requests');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to approve college');
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!window.confirm('Are you sure you want to reject this college submission? It will remain hidden from users.')) return;
        try {
            setActionLoading(true);
            await API.patch(`/admin/college/${id}/reject`);
            toast.success('College rejected successfully.');
            navigate('/admin/college-requests');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reject college');
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!college) return null;

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Header / Actions section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate(-1)} 
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
                        title="Back"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 line-clamp-1">{college.name}</h1>
                        <p className="text-gray-500 flex items-center gap-2">
                            <span className="capitalize">{college.status}</span>
                            <span>•</span>
                            Submitted on {new Date(college.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                {college.status === 'pending' && (
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleReject}
                            disabled={actionLoading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-xl font-medium transition-colors disabled:opacity-50"
                        >
                            <XCircle className="w-5 h-5" />
                            Reject
                        </button>
                        <button
                            onClick={handleApprove}
                            disabled={actionLoading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl font-medium transition-colors disabled:opacity-50"
                        >
                            <CheckCircle className="w-5 h-5" />
                            Approve
                        </button>
                    </div>
                )}
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Main Content (Left, 2 cols) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info & Overview */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Overview</h2>
                        <div className="aspect-video w-full rounded-xl overflow-hidden mb-6 bg-gray-100">
                            <img src={college.image} alt={college.name} className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1562774053-701939374585?w=800' }} />
                        </div>
                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                            {college.description || "No description provided."}
                        </p>
                        {college.overview && (
                            <div className="mt-4">
                                <h3 className="font-semibold text-gray-900 mb-2">Detailed Overview</h3>
                                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{college.overview}</p>
                            </div>
                        )}
                    </div>

                    {/* Courses & Fees */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-blue-500" />
                            Courses & Fees
                        </h2>
                        
                        <div className="mb-4">
                            <p className="text-sm text-gray-500 mb-1">Standard B.Tech Fee</p>
                            <p className="text-xl font-bold text-gray-900">₹{(college.fees || 0).toLocaleString()}</p>
                        </div>

                        {college.courses && college.courses.length > 0 && (
                            <div className="mb-4">
                                <h3 className="font-semibold text-gray-900 mb-2">Categories</h3>
                                <div className="flex flex-wrap gap-2">
                                    {college.courses.map((course, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                            {course}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {college.dynamicCourses && college.dynamicCourses.length > 0 && (
                            <div className="mt-6 overflow-x-auto">
                                <table className="w-full text-left text-sm text-gray-600">
                                    <thead className="bg-gray-50 border-b">
                                        <tr>
                                            <th className="px-4 py-2 font-semibold">Course Name</th>
                                            <th className="px-4 py-2 font-semibold">Duration</th>
                                            <th className="px-4 py-2 font-semibold text-right">Annual Fee (₹)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {college.dynamicCourses.map((c, idx) => (
                                            <tr key={idx}>
                                                <td className="px-4 py-3">{c.name}</td>
                                                <td className="px-4 py-3 text-gray-500">{c.duration}</td>
                                                <td className="px-4 py-3 text-right font-medium">{c.annualFee}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Highlights & Admission */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Highlights</h2>
                            {college.highlights && college.highlights.length > 0 ? (
                                <ul className="space-y-2">
                                    {college.highlights.map((h, i) => (
                                        <li key={i} className="flex gap-2 text-gray-700">
                                            <span className="text-green-500">•</span> {h}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-500 text-sm">No highlights specified.</p>
                            )}
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Admission Process</h2>
                            {college.admissionProcess && college.admissionProcess.length > 0 ? (
                                <ul className="space-y-3">
                                    {college.admissionProcess.map((step, i) => (
                                        <li key={i} className="flex gap-3 text-gray-700">
                                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold mt-0.5">
                                                {i + 1}
                                            </span>
                                            <p>{step}</p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-500 text-sm">No admission process specified.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar (Right, 1 col) */}
                <div className="space-y-6">
                    {/* Quick Facts */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Quick Facts</h2>
                        <dl className="space-y-4">
                            <div>
                                <dt className="text-sm text-gray-500 flex items-center gap-1.5"><MapPin className="w-4 h-4"/> Location</dt>
                                <dd className="font-medium text-gray-900 mt-1">{college.location}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500 flex items-center gap-1.5"><Building2 className="w-4 h-4"/> Ownership</dt>
                                <dd className="font-medium text-gray-900 mt-1">{college.ownership || 'Private'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500 flex items-center gap-1.5"><Clock className="w-4 h-4"/> Established</dt>
                                <dd className="font-medium text-gray-900 mt-1">{college.established || 'Not specified'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500 flex items-center gap-1.5"><Trophy className="w-4 h-4"/> Rating</dt>
                                <dd className="font-medium text-amber-600 mt-1">★ {college.rating}/5</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Ranking</dt>
                                <dd className="font-medium text-gray-900 mt-1">
                                    {college.ranking || '-'} 
                                    {college.indiaRanking && ` (India: #${college.indiaRanking})`}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Accreditation</dt>
                                <dd className="font-medium text-gray-900 mt-1">{college.accreditation || 'Not specified'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500 flex items-center gap-1.5"><Users className="w-4 h-4"/> Students</dt>
                                <dd className="font-medium text-gray-900 mt-1">{college.students || 'Not specified'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Campus Size</dt>
                                <dd className="font-medium text-gray-900 mt-1">{college.campusSize || 'Not specified'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Hostel</dt>
                                <dd className="font-medium text-gray-900 mt-1">{college.hostel || 'Not specified'}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* Placements */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2 flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-emerald-500" />
                            Placements
                        </h2>
                        <dl className="space-y-4">
                            <div>
                                <dt className="text-sm text-gray-500">Placement Rate</dt>
                                <dd className="font-bold text-gray-900 mt-1">{college.placementRate || 'Not specified'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Highest Package</dt>
                                <dd className="font-bold text-emerald-600 mt-1">{college.highestPackage || 'Not specified'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Average Package</dt>
                                <dd className="font-bold text-blue-600 mt-1">{college.averagePackage || 'Not specified'}</dd>
                            </div>
                        </dl>
                        
                        {college.recruiters && college.recruiters.length > 0 && (
                            <div className="mt-4 pt-4 border-t">
                                <dt className="text-sm text-gray-500 mb-2">Top Recruiters</dt>
                                <dd className="flex flex-wrap gap-1.5">
                                    {college.recruiters.map((r, i) => (
                                        <span key={i} className="px-2 py-1 bg-gray-50 border rounded text-xs text-gray-600">
                                            {r}
                                        </span>
                                    ))}
                                </dd>
                            </div>
                        )}
                    </div>

                    {/* Metadata */}
                    <div className="bg-gray-50 rounded-2xl border border-gray-100 p-6">
                        <h2 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">Submission Info</h2>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border shadow-sm">
                                <UserCircle className="w-6 h-6 text-gray-400" />
                            </div>
                            <div>
                                {college.submittedBy ? (
                                    <>
                                        <p className="font-medium text-gray-900 text-sm">{college.submittedBy.name}</p>
                                        <p className="text-xs text-gray-500">{college.submittedBy.email}</p>
                                    </>
                                ) : (
                                    <>
                                        <p className="font-medium text-gray-900 text-sm">System / Admin</p>
                                        <p className="text-xs text-gray-500">Added directly</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default CollegePreview;
