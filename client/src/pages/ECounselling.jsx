import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';

const ECounselling = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const preselectedCollegeId = searchParams.get('college');

    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [myRequests, setMyRequests] = useState([]);
    const [activeTab, setActiveTab] = useState('form'); // 'form' | 'status'

    // Form logic state
    const [form, setForm] = useState({
        college: preselectedCollegeId || '',
        course: '',
        fullName: user?.name || '',
        email: user?.email || '',
        phone: '',
        tenthPercent: '',
        twelfthPercent: '',
        twelfthStream: '',
        entranceExam: '',
        entranceScore: '',
        qualification: '12th Pass',
        marks: '',
        preferredStream: '',
        preferredLocation: '',
        preferredMode: 'Offline',
        budgetRange: '1-3 Lakhs',
        admissionYear: new Date().getFullYear(),
        urgency: 'medium',
        preferredContactMode: 'call',
        preferredContactTime: 'Anytime',
        preferredState: '',
        hostelRequired: '',
        message: '',
    });

    const [selectedCollege, setSelectedCollege] = useState(null);

    // Searchable dropdown state
    const [collegeSearchQuery, setCollegeSearchQuery] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (!user) {
            toast.error('Please login to request e-counselling');
            navigate('/login');
            return;
        }
        const fetchData = async () => {
            try {
                const [collegesRes, requestsRes] = await Promise.all([
                    API.get('/colleges?limit=500'), // Ensure we fetch enough to search
                    API.get('/counselling/my'),
                ]);
                const fetchedColleges = collegesRes.data.colleges || collegesRes.data;
                setColleges(fetchedColleges);
                setMyRequests(requestsRes.data);

                if (preselectedCollegeId) {
                    const found = fetchedColleges.find(c => c._id === preselectedCollegeId);
                    if (found) {
                        setSelectedCollege(found);
                        setCollegeSearchQuery(found.name);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
        
        // Handle click outside for custom dropdown
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [user, navigate, preselectedCollegeId]);

    const handleCollegeSelect = (college) => {
        setForm({ ...form, college: college._id, course: '' });
        setSelectedCollege(college);
        setCollegeSearchQuery(college.name);
        setShowDropdown(false);
    };

    const handleCollegeSearchChange = (e) => {
        setCollegeSearchQuery(e.target.value);
        setShowDropdown(true);
        if (e.target.value === '') {
            setForm({ ...form, college: '', course: '' });
            setSelectedCollege(null);
        }
    };

    const filteredColleges = colleges.filter(c => 
        c.name.toLowerCase().includes(collegeSearchQuery.toLowerCase()) || 
        c.location.toLowerCase().includes(collegeSearchQuery.toLowerCase())
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        
        try {
            // Enhanced payload for CRM
            const payload = {
                ...form,
                // Backward compatibility: keep folding these into message just in case old backend is still running somewhere
                // but primarily we are sending them as first-class fields now
                message: `[Metadata: Location=${form.preferredLocation}, State=${form.preferredState}, Hostel=${form.hostelRequired}]
                
${form.message}`.trim()
            };

            await API.post('/counselling', payload);
            toast.success('E-Counselling request submitted! Our expert counsellor will contact you soon.');
            
            // Success reset
            setActiveTab('status');
            const { data } = await API.get('/counselling/my');
            setMyRequests(data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit request');
        } finally {
            setSubmitting(false);
        }
    };

    const statusColors = {
        'new': 'bg-blue-100 text-blue-800 border-blue-200',
        'assigned': 'bg-indigo-100 text-indigo-800 border-indigo-200',
        'contacted': 'bg-yellow-100 text-yellow-800 border-yellow-200',
        'interested': 'bg-purple-100 text-purple-800 border-purple-200',
        'not_interested': 'bg-red-100 text-red-800 border-red-200',
        'converted': 'bg-emerald-100 text-emerald-800 border-emerald-200',
        'closed': 'bg-dark-200 text-dark-700 border-dark-300',
        // Legacy support
        pending: 'bg-amber-100 text-amber-800 border-amber-200',
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    return (
        <div className="pt-20 pb-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                
                {/* Hero / Header */}
                <div className="text-center mb-10 mt-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl shadow-lg mb-4 text-white">
                        <span className="text-3xl">🎓</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-dark-900 mb-3">
                        E-<span className="gradient-text">Counselling</span>
                    </h1>
                    <p className="text-lg text-dark-600 mb-6">Request personalized admission guidance for your dream college.</p>
                    
                    {/* Trust Badges */}
                    <div className="flex flex-wrap justify-center gap-4">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-700 font-medium text-sm border border-purple-100 shadow-sm">
                            <span className="text-lg">⭐</span> Expert Admission Guidance
                        </span>
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 font-medium text-sm border border-blue-100 shadow-sm">
                            <span className="text-lg">⏱️</span> Response Within 24 Hours
                        </span>
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 font-medium text-sm border border-emerald-100 shadow-sm">
                            <span className="text-lg">🤝</span> Personalized Counselling
                        </span>
                    </div>
                </div>

                {/* Tab Navigation Segmented Control */}
                <div className="flex bg-gray-100 rounded-xl p-1.5 mb-10 max-w-md mx-auto shadow-inner">
                    <button
                        onClick={() => setActiveTab('form')}
                        className={`flex-1 py-3 text-sm font-semibold rounded-lg transition-all ${
                            activeTab === 'form'
                            ? 'bg-purple-600 text-white shadow-md'
                            : 'bg-transparent text-gray-700 hover:text-gray-900 hover:bg-gray-200'
                        }`}
                    >
                        📝 New Request
                    </button>
                    <button
                        onClick={() => setActiveTab('status')}
                        className={`flex-1 py-3 text-sm font-semibold rounded-lg transition-all ${
                            activeTab === 'status'
                            ? 'bg-purple-600 text-white shadow-md'
                            : 'bg-transparent text-gray-700 hover:text-gray-900 hover:bg-gray-200'
                        }`}
                    >
                        📋 My Requests ({myRequests.length})
                    </button>
                </div>

                {/* New Request Form */}
                {activeTab === 'form' && (
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-10 animate-fade-in relative overflow-hidden">
                        
                        {/* Progress Indicator */}
                        <div className="hidden sm:flex items-center justify-between mb-10 px-4">
                            {['College Selection', 'Personal Details', 'Education', 'Preferences'].map((step, idx) => (
                                <div key={idx} className="flex flex-col items-center relative z-10 flex-1">
                                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 font-bold flex items-center justify-center mb-2 border-2 border-purple-200">
                                        {idx + 1}
                                    </div>
                                    <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">{step}</span>
                                    {/* Connecting lines */}
                                    {idx < 3 && <div className="absolute top-4 left-[50%] w-full h-0.5 bg-gray-200 -z-10" style={{ transform: 'translateX(16px)' }}></div>}
                                </div>
                            ))}
                        </div>
                        {/* Mobile Progress Bar (collapsed simple version) */}
                        <div className="sm:hidden mb-6 text-center">
                            <span className="text-xs font-bold text-purple-600 tracking-wider uppercase">Complete all sections below</span>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
                                <div className="h-full bg-purple-500 w-full"></div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-10">
                            
                            {/* Section: College Selection */}
                            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="text-xl">🏛️</span> College & Course Selection
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="relative" ref={dropdownRef}>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Select College *</label>
                                        <input 
                                            type="text" 
                                            value={collegeSearchQuery}
                                            onChange={handleCollegeSearchChange}
                                            onClick={() => setShowDropdown(true)}
                                            placeholder="Type to search colleges..."
                                            className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white shadow-sm"
                                            required={!form.college}
                                        />
                                        {/* Custom Dropdown List */}
                                        {showDropdown && (
                                            <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                                {filteredColleges.length > 0 ? (
                                                    filteredColleges.map((c) => (
                                                        <li 
                                                            key={c._id} 
                                                            onClick={() => handleCollegeSelect(c)}
                                                            className="px-4 py-3 hover:bg-purple-50 cursor-pointer border-b border-gray-50 last:border-0"
                                                        >
                                                            <div className="font-medium text-gray-900">{c.name}</div>
                                                            <div className="text-xs text-gray-500">{c.location}</div>
                                                        </li>
                                                    ))
                                                ) : (
                                                    <li className="px-4 py-3 text-sm text-gray-500 text-center">No colleges found matching &quot;{collegeSearchQuery}&quot;</li>
                                                )}
                                            </ul>
                                        )}
                                        {/* Hidden real input for native validation handling if needed, though state drives it */}
                                        <input type="hidden" value={form.college} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Course *</label>
                                        <select
                                            value={form.course}
                                            onChange={(e) => setForm({ ...form, course: e.target.value })}
                                            className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white shadow-sm disabled:bg-gray-100 disabled:text-gray-400"
                                            required
                                            disabled={!selectedCollege}
                                        >
                                            <option value="">{selectedCollege ? "Choose a course" : "Select a college first"}</option>
                                            {selectedCollege?.courses?.map(c => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Section: Personal Details */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-200 pb-2">
                                    <span className="text-xl">👤</span> Personal Details
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                        <input type="text" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm" required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm disabled:opacity-75 disabled:bg-gray-50" readOnly={!!user?.email} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                                        <div className="flex shadow-sm rounded-lg overflow-hidden border border-gray-300 focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-purple-500">
                                            <span className="inline-flex items-center px-4 bg-gray-50 text-gray-600 font-medium border-r border-gray-300">
                                                +91
                                            </span>
                                            <input 
                                                type="tel" 
                                                value={form.phone} 
                                                onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                                                placeholder="10-digit number" 
                                                pattern="[0-9]{10}" 
                                                className="w-full p-3 border-none focus:ring-0" 
                                                required 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section: Education Details */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-200 pb-2">
                                    <span className="text-xl">📚</span> Education Details
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">10th Percentage *</label>
                                        <input type="number" value={form.tenthPercent} onChange={(e) => setForm({ ...form, tenthPercent: e.target.value })} min="0" max="100" step="0.1" placeholder="e.g. 85.5" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm" required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">12th Percentage *</label>
                                        <input type="number" value={form.twelfthPercent} onChange={(e) => setForm({ ...form, twelfthPercent: e.target.value })} min="0" max="100" step="0.1" placeholder="e.g. 90.0" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm" required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">12th Stream *</label>
                                        <select value={form.twelfthStream} onChange={(e) => setForm({ ...form, twelfthStream: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm bg-white" required>
                                            <option value="">Select stream</option>
                                            <option value="Science">Science (PCM/PCB)</option>
                                            <option value="Commerce">Commerce</option>
                                            <option value="Arts/Humanities">Arts / Humanities</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Current Qualification *</label>
                                        <select value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm bg-white" required>
                                            <option value="">Select</option>
                                            <option value="10th Pass">10th Pass</option>
                                            <option value="12th Pass">12th Pass</option>
                                            <option value="Undergraduate">Undergraduate</option>
                                            <option value="Graduate">Graduate</option>
                                            <option value="Postgraduate">Postgraduate</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Target Admission Year *</label>
                                        <select value={form.admissionYear} onChange={(e) => setForm({ ...form, admissionYear: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm bg-white" required>
                                            <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
                                            <option value={new Date().getFullYear() + 1}>{new Date().getFullYear() + 1}</option>
                                            <option value={new Date().getFullYear() + 2}>{new Date().getFullYear() + 2}</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Entrance Exam (if any)</label>
                                        <input type="text" value={form.entranceExam} onChange={(e) => setForm({ ...form, entranceExam: e.target.value })} placeholder="e.g. JEE, NEET, CAT" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Entrance Score / Rank</label>
                                        <input type="text" value={form.entranceScore} onChange={(e) => setForm({ ...form, entranceScore: e.target.value })} placeholder="e.g. 95 percentile / Rank 5000" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Location (State / City) <span className="text-gray-400 font-normal">(Optional)</span></label>
                                        <input type="text" value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} placeholder="e.g. Delhi NCR, Maharashtra" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm" />
                                    </div>
                                </div>
                            </div>

                            {/* Section: Preferences */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-200 pb-2">
                                    <span className="text-xl">⚙️</span> Preferences
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Mode</label>
                                        <select value={form.preferredMode} onChange={(e) => setForm({ ...form, preferredMode: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm bg-white">
                                            <option value="Offline">Offline (On Campus)</option>
                                            <option value="Online">Online</option>
                                            <option value="Hybrid">Hybrid</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Budget Range (per year)</label>
                                        <select value={form.budgetRange} onChange={(e) => setForm({ ...form, budgetRange: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm bg-white">
                                            <option value="Below 1 Lakh">Below ₹1 Lakh</option>
                                            <option value="1-3 Lakhs">₹1 - 3 Lakhs</option>
                                            <option value="3-5 Lakhs">₹3 - 5 Lakhs</option>
                                            <option value="5-10 Lakhs">₹5 - 10 Lakhs</option>
                                            <option value="Above 10 Lakhs">Above ₹10 Lakhs</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Contact Mode</label>
                                        <select value={form.preferredContactMode} onChange={(e) => setForm({ ...form, preferredContactMode: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm bg-white">
                                            <option value="call">Voice Call</option>
                                            <option value="whatsapp">WhatsApp Message</option>
                                            <option value="chat">In-App Chat</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Contact Time</label>
                                        <input type="text" value={form.preferredContactTime} onChange={(e) => setForm({ ...form, preferredContactTime: e.target.value })} placeholder="e.g. After 5 PM, Weekends" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Query Urgency</label>
                                        <select value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm bg-white">
                                            <option value="low">Low (Just exploring)</option>
                                            <option value="medium">Medium (Planning next 3-6 months)</option>
                                            <option value="high">High (Need admission ASAP)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred State <span className="text-gray-400 font-normal">(Optional)</span></label>
                                        <input type="text" value={form.preferredState} onChange={(e) => setForm({ ...form, preferredState: e.target.value })} placeholder="e.g. Karnataka" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Hostel Required <span className="text-gray-400 font-normal">(Optional)</span></label>
                                        <select value={form.hostelRequired} onChange={(e) => setForm({ ...form, hostelRequired: e.target.value })} className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 shadow-sm bg-white">
                                            <option value="">Select preference</option>
                                            <option value="Yes">Yes, Hostel is required</option>
                                            <option value="No">No, I will manage my own stay</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Message / Additional Context */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Any specific question or concern?</label>
                                <textarea
                                    value={form.message}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    placeholder='Example: "I want a good engineering college in North India with strong placements and hostel facilities."'
                                    rows={4}
                                    className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 resize-none shadow-sm"
                                    maxLength={1000}
                                />
                            </div>

                            <div className="pt-4 border-t border-gray-100 flex flex-col items-center">
                                <button
                                    type="submit"
                                    className="w-full md:w-auto min-w-[300px] px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center text-lg"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <div className="flex items-center justify-center gap-3">
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Submitting Request...
                                        </div>
                                    ) : (
                                        'Submit E-Counselling Request'
                                    )}
                                </button>
                                <p className="text-sm text-gray-500 mt-3 font-medium flex items-center gap-1.5">
                                    <span>⏱️</span> Our counsellor will contact you within 24 hours.
                                </p>
                            </div>
                        </form>
                    </div>
                )}

                {/* My Requests Tracker */}
                {activeTab === 'status' && (
                    <div className="space-y-6 animate-fade-in relative max-w-3xl mx-auto">
                        {myRequests.length === 0 ? (
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center">
                                <span className="inline-block p-6 rounded-full bg-gray-50 mb-4 text-5xl">📭</span>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No counselling requests yet</h3>
                                <p className="text-gray-500 mb-8 max-w-sm mx-auto">Submit your first e-counselling request to get personalized guidance from our experts.</p>
                                <button 
                                    onClick={() => setActiveTab('form')} 
                                    className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md transition-colors"
                                >
                                    📝 Create New Request
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6">
                                {myRequests.map((req) => (
                                    <div key={req._id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100 p-6 flex flex-col">
                                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900 mb-1">
                                                    {req.college?.name || 'Unknown College'}
                                                </h3>
                                                <p className="text-sm font-medium text-purple-700 bg-purple-50 inline-block px-2 py-0.5 rounded mr-2 mb-2 sm:mb-0">
                                                    {req.course}
                                                </p>
                                                <span className="text-sm text-gray-500 inline-flex items-center gap-1">
                                                    <span>📍</span> {req.college?.location || 'Unknown Location'}
                                                </span>
                                            </div>
                                            <div className="text-left sm:text-right flex flex-col gap-2 shrink-0">
                                                <span className={`inline-flex px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg border ${statusColors[req.status] || statusColors['pending']}`}>
                                                    {req.status === 'pending' && '⏳ '}
                                                    {req.status === 'in-review' && '🔍 '}
                                                    {(req.status === 'counselled' || req.status === 'contacted') && '✅ '}
                                                    {req.status === 'closed' && '📦 '}
                                                    {req.status === 'new' ? 'New' : 
                                                     req.status === 'assigned' ? 'Assigned' : 
                                                     req.status === 'contacted' ? 'Contacted' : 
                                                     req.status === 'interested' ? 'Shortlisted' :
                                                     req.status === 'converted' ? 'Converted' :
                                                     req.status.replace('_', ' ')}
                                                </span>
                                                <span className="text-xs text-gray-400 font-medium">
                                                    Req: {new Date(req.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                                <p className="text-xs text-gray-500 font-medium tracking-wide uppercase mb-1">10th %</p>
                                                <p className="font-bold text-gray-800">{req.tenthPercent}%</p>
                                            </div>
                                            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                                <p className="text-xs text-gray-500 font-medium tracking-wide uppercase mb-1">12th %</p>
                                                <p className="font-bold text-gray-800">{req.twelfthPercent}%</p>
                                            </div>
                                            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                                <p className="text-xs text-gray-500 font-medium tracking-wide uppercase mb-1">Stream</p>
                                                <p className="font-bold text-gray-800 truncate" title={req.twelfthStream}>{req.twelfthStream}</p>
                                            </div>
                                            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                                <p className="text-xs text-gray-500 font-medium tracking-wide uppercase mb-1">Budget</p>
                                                <p className="font-bold text-gray-800 truncate" title={req.budgetRange}>{req.budgetRange}</p>
                                            </div>
                                        </div>

                                        {req.adminNotes && (
                                            <div className="mt-auto p-4 bg-purple-50 rounded-xl border border-purple-100">
                                                <p className="text-xs font-bold text-purple-800 mb-2 uppercase tracking-wider flex items-center gap-1">
                                                    <span className="text-base">💬</span> Counsellor Notes
                                                </p>
                                                <p className="text-sm text-gray-800 leading-relaxed font-medium">{req.adminNotes}</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ECounselling;
