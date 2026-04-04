import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import CollegeCard from '../components/CollegeCard';

const CollegeDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [college, setCollege] = useState(null);
    const [volunteers, setVolunteers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showApply, setShowApply] = useState(false);
    const [form, setForm] = useState({ course: '', phone: '', message: '' });
    const [applying, setApplying] = useState(false);
    const [recommendedColleges, setRecommendedColleges] = useState([]);

    // Volunteer Modal State
    const [showVolunteerModal, setShowVolunteerModal] = useState(false);
    const [volunteerStep, setVolunteerStep] = useState(1);
    const [isSubmittingVolunteer, setIsSubmittingVolunteer] = useState(false);
    const [volunteerForm, setVolunteerForm] = useState({
        course: '',
        year: '',
        motivation: ''
    });
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [collegeResult, volunteersResult] = await Promise.allSettled([
                    API.get(`/colleges/${id}`),
                    API.get(`/users/volunteers/${id}`),
                ]);

                if (collegeResult.status === 'rejected') {
                    toast.error('Failed to load college details');
                    setLoading(false);
                    return;
                }

                const fetchedCollege = collegeResult.value.data;
                setCollege(fetchedCollege);

                if (volunteersResult.status === 'fulfilled') {
                    setVolunteers(volunteersResult.value.data);
                } else {
                    console.error('Failed to load volunteers', volunteersResult.reason);
                }

                if (fetchedCollege.stream) {
                    try {
                        const recRes = await API.get(`/colleges?stream=${fetchedCollege.stream}&limit=4`);
                        const filtered = recRes.data.colleges.filter(c => c._id !== id).slice(0, 3);
                        setRecommendedColleges(filtered);
                    } catch (e) {
                        console.error('Failed to load recommended colleges', e);
                    }
                }
            } catch (err) {
                toast.error('Failed to load college details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleVolunteerSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            toast.error('Please login to apply');
            return navigate('/login');
        }
        setIsSubmittingVolunteer(true);
        try {
            await API.post('/auth/apply-volunteer', {
                college: id,
                course: volunteerForm.course,
                year: volunteerForm.year,
                motivation: volunteerForm.motivation
            });
            toast.success('Your application has been submitted and is pending approval!');
            setVolunteerStep(3); // Success step
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        } finally {
            setIsSubmittingVolunteer(false);
        }
    };

    const renderStars = (rating) => {
        const full = Math.floor(rating);
        const half = rating - full >= 0.5;
        return (
            <span className="text-amber-500 text-xs tracking-tight">
                {'★'.repeat(full)}{half ? '½' : ''}{'☆'.repeat(5 - full - (half ? 1 : 0))}
            </span>
        );
    };

    if (loading) return <div className="pt-20"><Loader /></div>;
    if (!college) {
        return (
            <div className="pt-24 text-center">
                <p className="text-5xl mb-4">😕</p>
                <h2 className="text-2xl font-bold text-dark-700 mb-2">College not found</h2>
                <Link to="/colleges" className="btn-primary mt-4 inline-flex">← Back to Colleges</Link>
            </div>
        );
    }

    return (
        <div className="pt-20 pb-16 bg-gray-50 min-h-screen">
            {/* ─── HERO SECTION ─── */}
            <div className="relative overflow-hidden mb-0">
                <div className="relative h-72 sm:h-80 lg:h-[420px]">
                    <img
                        src={college.image}
                        alt={college.name}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent" />

                    <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 lg:p-10 max-w-7xl mx-auto">
                        {/* Rating + Location */}
                        <div className="flex items-center flex-wrap gap-2 mb-3">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/90 backdrop-blur-sm rounded-full text-sm font-bold text-white shadow-sm">
                                ★ {(college.rating || 0).toFixed(1)}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium text-white">
                                📍 {college.location}
                            </span>
                            {volunteers.length > 0 && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/30 backdrop-blur-sm rounded-full text-sm font-medium text-white">
                                    🤝 {volunteers.length} {volunteers.length === 1 ? 'Volunteer' : 'Volunteers'}
                                </span>
                            )}
                        </div>

                        {/* College Name */}
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">{college.name}</h1>

                        {/* Quick Badges */}
                        <div className="flex flex-wrap gap-2 mb-5">
                            {[
                                { icon: '🏛️', label: college.ownership || 'Private University' },
                                { icon: '📅', label: college.established ? `Est. ${college.established}` : 'Est. Unknown' },
                                { icon: '👥', label: college.students ? `${college.students} Students` : 'Students N/A' },
                                { icon: '📚', label: `${college.dynamicCourses?.length || college.courses?.length || 0} Courses Available` },
                            ].map((badge, i) => (
                                <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg text-xs font-medium text-white">
                                    {badge.icon} {badge.label}
                                </span>
                            ))}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={() => setShowApply(true)}
                                className="px-6 py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 shadow-lg shadow-purple-600/30 transition-all duration-200"
                            >
                                📝 Apply Now
                            </button>
                            <Link
                                to="/compare"
                                className="px-6 py-2.5 bg-white/15 backdrop-blur-sm text-white text-sm font-semibold rounded-xl border border-white/30 hover:bg-white/25 transition-all duration-200"
                            >
                                📊 Compare College
                            </Link>
                            <Link
                                to={user ? '/chat' : '/login'}
                                className="px-6 py-2.5 bg-emerald-500/80 backdrop-blur-sm text-white text-sm font-semibold rounded-xl hover:bg-emerald-500 transition-all duration-200"
                            >
                                💬 Talk to Student
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── BREADCRUMB ─── */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <nav className="flex items-center gap-2 text-sm text-gray-400">
                    <Link to="/colleges" className="hover:text-purple-600 transition-colors">Colleges</Link>
                    <span>/</span>
                    <span className="text-gray-700 font-medium truncate">{college.name}</span>
                </nav>
            </div>

            {/* ─── MAIN CONTENT ─── */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Column */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* ─── ABOUT & OVERVIEW ─── */}
                        <section className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8 hover:shadow-lg transition-shadow duration-300">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-sm">🏫</span>
                                About {college.name}
                            </h2>
                            <div className="prose prose-purple max-w-none">
                                <p className="text-gray-600 leading-relaxed mb-8">
                                    {college.overview || college.description}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[
                                    { icon: '🏗️', label: 'Campus Size', value: college.campusSize || 'N/A' },
                                    { icon: '🏆', label: 'Accreditation', value: college.accreditation || 'N/A' },
                                    { icon: '🏛️', label: 'Ownership', value: college.ownership || 'N/A' },
                                    ...(college.indiaRanking ? [{ icon: '🇮🇳', label: 'India Ranking', value: `#${college.indiaRanking}` }] : []),
                                    ...(college.globalRanking ? [{ icon: '🌍', label: 'Global Ranking', value: `#${college.globalRanking}` }] : []),
                                    ...(!college.indiaRanking && !college.globalRanking ? [{ icon: '📈', label: 'Ranking', value: college.ranking || 'N/A' }] : []),
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100 transition-colors hover:bg-gray-100/50">
                                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm text-xl">
                                            {item.icon}
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{item.label}</p>
                                            <p className="text-sm font-bold text-gray-800">{item.value}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* ─── HIGHLIGHTS ─── */}
                        {college.highlights && college.highlights.length > 0 && (
                            <section className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8 hover:shadow-lg transition-shadow duration-300">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-sm">💎</span>
                                    Key Highlights
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {college.highlights.map((highlight, idx) => (
                                        <div key={idx} className="flex items-start gap-3 p-3 group">
                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0 group-hover:scale-125 transition-transform" />
                                            <span className="text-gray-700 text-sm font-medium leading-relaxed">{highlight}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* ─── ADMISSION PROCESS ─── */}
                        {college.admissionProcess && college.admissionProcess.length > 0 && (
                            <section className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8 hover:shadow-lg transition-shadow duration-300">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-sm">📝</span>
                                    Admission Process
                                </h2>
                                <div className="space-y-4">
                                    {college.admissionProcess.map((step, idx) => (
                                        <div key={idx} className="flex gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-md">
                                                    {idx + 1}
                                                </div>
                                                {idx !== college.admissionProcess.length - 1 && (
                                                    <div className="w-0.5 h-full bg-gray-100 min-h-[20px]" />
                                                )}
                                            </div>
                                            <div className="pb-4">
                                                <p className="text-gray-700 text-sm font-medium leading-relaxed">{step}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* ─── CUTOFFS ─── */}
                        {college.cutoffs && college.cutoffs.length > 0 && (
                            <section className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8 hover:shadow-lg transition-shadow duration-300">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-sm">📊</span>
                                    Entrance Cutoffs
                                </h2>
                                <div className="overflow-hidden rounded-xl border border-gray-100 shadow-sm">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-100">
                                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Category</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Cutoff Score/Rank</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {college.cutoffs.map((item, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-6 py-4 text-sm font-semibold text-gray-700">{item.category}</td>
                                                    <td className="px-6 py-4 text-sm font-bold text-purple-600 text-right">{item.score}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        )}

                        {/* ─── PLACEMENT STATISTICS ─── */}
                        <section className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8 hover:shadow-lg transition-shadow duration-300">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">💰</span>
                                Placement Statistics
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                                {[
                                    { label: 'Highest Package', value: college.highestPackage || 'N/A', color: 'from-purple-600 to-indigo-600' },
                                    { label: 'Average Package', value: college.averagePackage || 'N/A', color: 'from-emerald-600 to-teal-600' },
                                    { label: 'Placement Rate', value: college.placementRate || 'N/A', color: 'from-amber-500 to-orange-500' },
                                ].map((stat, i) => (
                                    <div key={i} className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg shadow-gray-200/50`}>
                                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">{stat.label}</p>
                                        <p className="text-xl font-extrabold">{stat.value}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Recruiters Chips */}
                            {college.recruiters && college.recruiters.length > 0 && (
                                <div className="mt-8 pt-8 border-t border-gray-50">
                                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Top Recruiters</p>
                                    <div className="flex flex-wrap gap-2">
                                        {college.recruiters.map((recruiter, idx) => (
                                            <span key={idx} className="px-4 py-2 bg-gray-50 text-gray-700 text-xs font-bold rounded-full border border-gray-100 hover:border-purple-200 hover:bg-white hover:shadow-sm transition-all cursor-default">
                                                {recruiter}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* ─── COURSES OFFERED ─── */}
                        <section className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
                            <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                                <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-sm">📚</span>
                                Courses Offered
                            </h2>
                            <p className="text-sm text-gray-500 mb-6">{college.dynamicCourses?.length || college.courses?.length || 0} courses available at {college.name}</p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {(college.dynamicCourses && college.dynamicCourses.length > 0) ? (
                                    college.dynamicCourses.map((course, idx) => (
                                        <div key={course._id || idx} className="group p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-purple-200 transition-all duration-300">
                                            <div className="flex items-start gap-3 mb-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                    <span className="text-purple-600 text-sm font-bold">{idx + 1}</span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-sm font-bold text-gray-900 group-hover:text-purple-700 transition-colors">{course.name}</h3>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-gray-500 mb-3 pl-[52px]">
                                                <span className="flex items-center gap-1">
                                                    ⏱️ {course.duration}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    💰 ₹{Number(course.fees || 0).toLocaleString('en-IN')}/yr
                                                </span>
                                            </div>
                                            <div className="pl-[52px]">
                                                <button
                                                    onClick={() => { setForm({ ...form, course: course.name }); setShowApply(true); }}
                                                    className="text-xs font-semibold text-purple-600 hover:text-purple-700 transition-colors"
                                                >
                                                    Apply for this course →
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    (college.courses || []).map((course, idx) => {
                                        // Handle both string courses ("B.Tech") and object courses ({name, duration, fees})
                                        // inserted directly into MongoDB
                                        const isObj = course !== null && typeof course === 'object';
                                        const courseName = isObj ? (course.name || 'Unknown Course') : course;
                                        const courseDuration = isObj && course.duration ? `${course.duration} Year${course.duration > 1 ? 's' : ''}` : ['4 Years', '3 Years', '2 Years', '5 Years'][idx % 4];
                                        const courseFee = isObj && (course.fees || course.annualFee)
                                            ? Number(course.fees || course.annualFee).toLocaleString('en-IN')
                                            : (() => {
                                                const baseFees = college.fees || 0;
                                                const variants = [baseFees, Math.round(baseFees * 0.8), Math.round(baseFees * 1.2), Math.round(baseFees * 0.9)];
                                                return variants[idx % 4].toLocaleString('en-IN');
                                            })();
                                        return (
                                            <div key={courseName + idx} className="group p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-purple-200 transition-all duration-300">
                                                <div className="flex items-start gap-3 mb-3">
                                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                        <span className="text-purple-600 text-sm font-bold">{idx + 1}</span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-bold text-gray-900 group-hover:text-purple-700 transition-colors">{courseName}</h3>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 text-xs text-gray-500 mb-3 pl-[52px]">
                                                    <span className="flex items-center gap-1">
                                                        ⏱️ {courseDuration}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        💰 ₹{courseFee}/yr
                                                    </span>
                                                </div>
                                                <div className="pl-[52px]">
                                                    <button
                                                        onClick={() => { setForm({ ...form, course: courseName }); setShowApply(true); }}
                                                        className="text-xs font-semibold text-purple-600 hover:text-purple-700 transition-colors"
                                                    >
                                                        Apply for this course →
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </section>

                        {/* ─── VOLUNTEER COUNSELORS ─── */}
                        <section className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                        <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">🤝</span>
                                        Volunteer Counselors
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1 ml-10">
                                        Real students from this college ready to help you
                                    </p>
                                </div>
                                {volunteers.length > 0 && (
                                    <span className="inline-flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
                                        <span className="w-2 h-2 bg-emerald-500 rounded-full mr-1.5 animate-pulse" />
                                        {volunteers.length} online
                                    </span>
                                )}
                            </div>

                            {volunteers.length === 0 ? (
                                <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                    <p className="text-4xl mb-3">🙋</p>
                                    <p className="text-base font-semibold text-gray-700 mb-1">No volunteers available yet</p>
                                    <p className="text-sm text-gray-400 mb-5">Be the first to help students explore this college</p>
                                    <button
                                        onClick={() => user ? setShowVolunteerModal(true) : navigate('/signup')}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 shadow-sm transition-all"
                                    >
                                        ✋ Become a Volunteer
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {volunteers.map((v) => (
                                        <div
                                            key={v._id}
                                            className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all duration-300"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full flex items-center justify-center shadow-sm">
                                                        <span className="text-white font-bold text-sm">
                                                            {v.name?.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-800 text-sm">{v.name}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        {renderStars(v.volunteerRating)}
                                                        <span className="text-xs text-gray-400">
                                                            {v.volunteerRating.toFixed(1)} ({v.totalRatings} {v.totalRatings === 1 ? 'review' : 'reviews'})
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Link
                                                to={user ? '/chat' : '/login'}
                                                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-all shadow-sm hover:shadow-md"
                                            >
                                                💬 Chat Now
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* ─── VIRTUAL CAMPUS TOUR ─── */}
                        <section className="bg-gradient-to-br from-gray-900 to-purple-900 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
                            <div className="p-6">
                                <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                                    🎥 Virtual Campus Tour
                                </h2>
                                <p className="text-sm text-gray-300 mb-5">
                                    Explore {college.name} virtually with our immersive campus gallery. Get a feel for the campus before you visit.
                                </p>

                                {/* Preview Images */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                                    {[
                                        { label: 'Main Campus', filter: 'brightness-90' },
                                        { label: 'Library', filter: 'brightness-75' },
                                        { label: 'Sports Complex', filter: 'brightness-80' },
                                    ].map((preview, i) => (
                                        <div key={i} className="relative group rounded-xl overflow-hidden aspect-video">
                                            <img
                                                src={college.image}
                                                alt={preview.label}
                                                className={`w-full h-full object-cover ${preview.filter} group-hover:scale-105 transition-transform duration-500`}
                                            />
                                            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-all" />
                                            <p className="absolute bottom-2 left-2 text-[10px] font-medium text-white bg-black/40 px-2 py-0.5 rounded-md">
                                                {preview.label}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <Link
                                    to={`/colleges/${id}/tour`}
                                    className="inline-flex items-center justify-center w-full px-5 py-3 text-sm font-semibold text-gray-900 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                                >
                                    🎥 Take Virtual Tour
                                </Link>
                            </div>
                        </section>
                    </div>

                    {/* ─── SIDEBAR (STICKY) ─── */}
                    <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">

                        {/* Fee Card + Actions */}
                        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
                            <p className="text-sm text-gray-400 mb-1">Annual Fees</p>
                            <p className="text-3xl font-bold text-purple-600 mb-6">₹{(college.fees || 0).toLocaleString('en-IN')}</p>

                            <button
                                onClick={() => setShowApply(true)}
                                className="w-full py-3 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 shadow-md shadow-purple-200 hover:shadow-lg transition-all duration-200"
                            >
                                📝 Apply Now
                            </button>
                            <Link
                                to={`/colleges/${id}/tour`}
                                className="flex items-center justify-center w-full mt-3 px-5 py-3 text-sm font-semibold text-cyan-700 bg-cyan-50 rounded-xl border border-cyan-200 hover:bg-cyan-100 transition-all"
                            >
                                🎥 Virtual Tour
                            </Link>
                            <Link
                                to="/compare"
                                className="flex items-center justify-center w-full mt-3 px-5 py-3 text-sm font-semibold text-gray-700 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-all"
                            >
                                📊 Compare Colleges
                            </Link>
                            <Link
                                to={`/e-counselling?college=${id}`}
                                className="flex items-center justify-center w-full mt-3 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-cyan-600 rounded-xl shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
                            >
                                🎓 Request E-Counselling
                            </Link>
                        </div>

                        {/* Chat Help Box */}
                        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-xl shadow-md p-5 text-white hover:shadow-lg transition-shadow duration-300">
                            <h3 className="font-bold text-lg mb-1">🤝 Need Help?</h3>
                            <p className="text-sm text-emerald-100 mb-4">
                                {volunteers.length > 0
                                    ? `${volunteers.length} volunteer${volunteers.length > 1 ? 's' : ''} from this college can guide you`
                                    : 'Ask your questions via our chat feature'}
                            </p>
                            <Link
                                to={user ? '/chat' : '/login'}
                                className="inline-flex items-center justify-center w-full px-5 py-2.5 text-sm font-semibold text-emerald-700 bg-white rounded-xl shadow-md hover:shadow-lg transition-all"
                            >
                                💬 Talk to a Student
                            </Link>
                        </div>

                        {/* Quick Facts */}
                        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <span className="w-7 h-7 bg-amber-100 rounded-lg flex items-center justify-center text-xs">📋</span>
                                Quick Facts
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { label: 'Location', value: college.location || 'N/A', color: 'text-gray-700' },
                                    { label: 'Rating', value: `★ ${(college.rating || 0).toFixed(1)}/5`, color: 'text-amber-600' },
                                    ...(college.indiaRanking ? [{ label: 'India Ranking', value: `#${college.indiaRanking}`, color: 'text-purple-600' }] : []),
                                    ...(college.globalRanking ? [{ label: 'Global Ranking', value: `#${college.globalRanking}`, color: 'text-blue-600' }] : []),
                                    { label: 'Courses', value: `${college.dynamicCourses?.length || college.courses?.length || 0} available`, color: 'text-gray-700' },
                                    { label: 'Volunteers', value: `${volunteers.length} volunteers`, color: 'text-emerald-600' },
                                    { label: 'Placement Rate', value: college.placementRate || 'N/A', color: 'text-purple-600' },
                                    { label: 'Highest Package', value: college.highestPackage || 'N/A', color: 'text-green-600' },
                                    { label: 'Average Package', value: college.averagePackage || 'N/A', color: 'text-emerald-600' },
                                    { label: 'Campus Size', value: college.campusSize || 'N/A', color: 'text-gray-700' },
                                    { label: 'Hostel', value: college.hostel || 'N/A', color: 'text-blue-600' },
                                ].map((fact, i) => (
                                    <div key={i} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
                                        <span className="text-sm text-gray-500">{fact.label}</span>
                                        <span className={`text-sm font-medium ${fact.color}`}>{fact.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── RECOMMENDED COLLEGES ─── */}
            {recommendedColleges.length > 0 && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center text-sm">🔥</span>
                        Recommended Colleges
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {recommendedColleges.map((rec) => (
                            <CollegeCard key={rec._id} college={rec} />
                        ))}
                    </div>
                </div>
            )}

            {/* ─── APPLY MODAL ─── */}
            {showApply && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-lg animate-slide-up">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Apply to {college.name}</h2>
                            <button
                                onClick={() => setShowApply(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors text-gray-400"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleApply} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                                <select
                                    value={form.course}
                                    onChange={(e) => setForm({ ...form, course: e.target.value })}
                                    className="input-field"
                                    required
                                >
                                    <option value="">Select a course</option>
                                    {college.dynamicCourses && college.dynamicCourses.length > 0
                                        ? college.dynamicCourses.map((c) => (
                                            <option key={c._id || c.name} value={c.name}>{c.name}</option>
                                        ))
                                        : (college.courses || []).map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                <input
                                    type="tel"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    placeholder="10-digit phone number"
                                    pattern="[0-9]{10}"
                                    className="input-field"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Message (optional)</label>
                                <textarea
                                    value={form.message}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    placeholder="Any specific query or message..."
                                    rows={3}
                                    className="input-field resize-none"
                                    maxLength={500}
                                />
                            </div>
                            <button type="submit" className="w-full py-3 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 shadow-md transition-all" disabled={applying}>
                                {applying ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
            {/* ─── VOLUNTEER REGISTRATION MODAL ─── */}
            {showVolunteerModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-md">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-slide-up">
                        {/* Modal Header */}
                        <div className="relative p-6 sm:p-8 border-b border-gray-100">
                            <button
                                onClick={() => {
                                    setShowVolunteerModal(false);
                                    setVolunteerStep(1);
                                }}
                                className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-400"
                            >
                                ✕
                            </button>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-xl">
                                    🤝
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Become a Volunteer</h2>
                                    <p className="text-xs text-gray-400">Join {college.name} mentorship program</p>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            {volunteerStep < 3 && (
                                <div className="flex items-center gap-2 mt-6">
                                    {[1, 2].map((s) => (
                                        <div
                                            key={s}
                                            className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${volunteerStep >= s ? 'bg-purple-600' : 'bg-gray-100'}`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 sm:p-8">
                            {volunteerStep === 1 && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-3">Which course are you in?</label>
                                        <select
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-gray-700"
                                            value={volunteerForm.course}
                                            onChange={(e) => setVolunteerForm({ ...volunteerForm, course: e.target.value })}
                                        >
                                            <option value="">Select your course</option>
                                            {college.dynamicCourses && college.dynamicCourses.length > 0
                                                ? college.dynamicCourses.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)
                                                : (college.courses || []).map((c) => {
                                                    const name = typeof c === 'string' ? c : c.name;
                                                    return <option key={name} value={name}>{name}</option>;
                                                })
                                            }
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-3">Your Current Year</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Alumni'].map((y) => (
                                                <button
                                                    key={y}
                                                    type="button"
                                                    onClick={() => setVolunteerForm({ ...volunteerForm, year: y })}
                                                    className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${volunteerForm.year === y
                                                        ? 'bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-200'
                                                        : 'bg-white border-gray-200 text-gray-600 hover:border-purple-300'
                                                        }`}
                                                >
                                                    {y}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            if (!volunteerForm.course || !volunteerForm.year) {
                                                return toast.error('Please select both course and year');
                                            }
                                            setVolunteerStep(2);
                                        }}
                                        className="w-full py-4 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 shadow-lg shadow-purple-200 transition-all flex items-center justify-center gap-2"
                                    >
                                        Next Step ➔
                                    </button>
                                </div>
                            )}

                            {volunteerStep === 2 && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-3">Why do you want to help students?</label>
                                        <textarea
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-gray-700 min-h-[120px] resize-none"
                                            placeholder="Write a brief statement about your skills or willingness to guide juniors..."
                                            value={volunteerForm.motivation}
                                            onChange={(e) => setVolunteerForm({ ...volunteerForm, motivation: e.target.value })}
                                        />
                                        <p className="mt-2 text-[10px] text-gray-400">Min 50 characters recommended</p>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => setVolunteerStep(1)}
                                            className="px-6 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handleVolunteerSubmit}
                                            disabled={isSubmittingVolunteer || volunteerForm.motivation.length < 10}
                                            className="flex-1 py-4 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 shadow-lg shadow-purple-200 transition-all disabled:opacity-50"
                                        >
                                            {isSubmittingVolunteer ? 'Submitting...' : 'Submit Registeration'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {volunteerStep === 3 && (
                                <div className="text-center py-8">
                                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
                                        ✨
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Application Sent!</h3>
                                    <p className="text-gray-500 text-sm mb-8 px-4">
                                        Thank you for your interest! Your application is now being reviewed by the EduVista team. We'll notify you once you're approved.
                                    </p>
                                    <button
                                        onClick={() => setShowVolunteerModal(false)}
                                        className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-black transition-all"
                                    >
                                        Done
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CollegeDetails;
