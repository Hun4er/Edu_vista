import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import { 
    ChevronLeft, User, Phone, Mail, MapPin, 
    GraduationCap, Target, Calendar, Clock, 
    AlertCircle, Send, History, StickyNote,
    CheckCircle, UserCheck, Briefcase
} from 'lucide-react';

const CounsellingDetails = () => {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [note, setNote] = useState('');
    const [submittingNote, setSubmittingNote] = useState(false);

    const fetchData = async () => {
        try {
            const { data } = await API.get(`/admin/counselling/${id}`);
            setData(data);
        } catch (err) {
            toast.error('Failed to fetch lead details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, [id]);

    const handleStatusUpdate = async (newStatus) => {
        try {
            await API.patch(`/admin/counselling/${id}/status`, { status: newStatus });
            toast.success('Status updated');
            fetchData();
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!note.trim()) return;
        setSubmittingNote(true);
        try {
            await API.post(`/admin/counselling/${id}/note`, { noteText: note });
            setNote('');
            toast.success('Note added');
            fetchData();
        } catch (err) {
            toast.error('Failed to add note');
        } finally {
            setSubmittingNote(false);
        }
    };

    if (loading) return <Loader />;
    if (!data) return <div className="p-8 text-center">Lead not found</div>;

    const { request, notes, activities } = data;

    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link to="/admin/counselling" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors mb-4">
                        <ChevronLeft className="w-4 h-4" /> Back to Lead List
                    </Link>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center text-white shadow-xl">
                                <User className="w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{request.fullName}</h1>
                                <p className="text-gray-500 flex items-center gap-2 font-medium">
                                    <Clock className="w-4 h-4" /> Lead ID: {request._id.slice(-8).toUpperCase()} • Created on {new Date(request.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <StatusDropdown currentStatus={request.status} onUpdate={handleStatusUpdate} />
                            <div className={`px-4 py-2 rounded-xl text-sm font-bold border flex items-center gap-2 ${request.urgency === 'high' ? 'bg-red-50 text-red-700 border-red-200' : request.urgency === 'medium' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                                <AlertCircle className="w-4 h-4" /> {request.urgency?.toUpperCase() || 'MEDIUM'} URGENCY
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Student Info & Academics */}
                    <div className="lg:col-span-2 space-y-8">
                        
                        {/* Summary Card */}
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <Briefcase className="text-gray-400 w-5 h-5" /> Opportunity Overview
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <InfoItem icon={<Phone />} label="Phone" value={request.phone} />
                                    <InfoItem icon={<Mail />} label="Email" value={request.email} />
                                    <InfoItem icon={<MapPin />} label="Target Location" value={request.preferredLocation || 'Not specified'} />
                                </div>
                                <div className="space-y-4">
                                    <InfoItem icon={<Target />} label="Preferred Stream" value={request.preferredStream || request.twelfthStream} />
                                    <InfoItem icon={<GraduationCap />} label="Target Course" value={request.course} />
                                    <InfoItem icon={<Calendar />} label="Admission Year" value={request.admissionYear || 'Next Intake'} />
                                </div>
                            </div>
                        </div>

                        {/* Academics Section */}
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <GraduationCap className="text-gray-400 w-5 h-5" /> Academic Background
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                <AcademicCard label="10th Marks" value={`${request.tenthPercent}%`} />
                                <AcademicCard label="12th Marks" value={`${request.twelfthPercent}%`} />
                                <AcademicCard label="12th Stream" value={request.twelfthStream} />
                                <AcademicCard label="Entrance Exam" value={request.entranceExam || 'N/A'} />
                                <AcademicCard label="Entrance Score" value={request.entranceScore || 'N/A'} />
                                <AcademicCard label="Qualification" value={request.qualification || '12th Pass'} />
                            </div>
                        </div>

                        {/* Preferences & Message */}
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <Target className="text-gray-400 w-5 h-5" /> Preferences & Message
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-6">
                                <div className="bg-gray-50 rounded-2xl p-4">
                                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Budget Range</p>
                                    <p className="font-bold text-gray-900">{request.budgetRange}</p>
                                </div>
                                <div className="bg-gray-50 rounded-2xl p-4">
                                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Contact Mode</p>
                                    <p className="font-bold text-gray-900">{request.preferredContactMode || 'Call'} ({request.preferredContactTime || 'Anytime'})</p>
                                </div>
                            </div>
                            <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4">
                                <p className="text-xs font-bold text-orange-400 uppercase mb-2">Student Inquiry Message</p>
                                <p className="text-gray-700 italic leading-relaxed font-medium">"{request.message || 'No specific message provided.'}"</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: CRM Tools (Notes & Timeline) */}
                    <div className="space-y-8">
                        
                        {/* Contact Quick Actions */}
                        <div className="bg-gray-900 rounded-3xl p-6 text-white shadow-xl">
                            <h3 className="font-bold mb-4 flex items-center gap-2 text-gray-400 uppercase text-xs tracking-widest">Lead Actions</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <a href={`tel:${request.phone}`} className="flex items-center justify-center gap-2 p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors font-bold text-sm">
                                    <Phone className="w-4 h-4" /> Call
                                </a>
                                <a href={`https://wa.me/${request.phone}`} target="_blank" className="flex items-center justify-center gap-2 p-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-xl transition-colors font-bold text-sm border border-green-500/30">
                                    <Send className="w-4 h-4" /> WhatsApp
                                </a>
                            </div>
                        </div>

                        {/* Internal Notes */}
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                    <StickyNote className="w-5 h-5 text-gray-400" /> Internal Notes
                                </h3>
                            </div>
                            <div className="p-6">
                                <form onSubmit={handleAddNote} className="mb-6">
                                    <textarea 
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                        placeholder="Add a private note about this lead..."
                                        className="w-full rounded-2xl border-gray-200 bg-gray-50 text-sm focus:ring-gray-900 focus:border-gray-900 mb-3 h-24 p-4"
                                    ></textarea>
                                    <button 
                                        disabled={submittingNote}
                                        className="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-bold shadow-sm hover:shadow-md transition-all active:scale-[0.98] disabled:opacity-50"
                                    >
                                        {submittingNote ? 'Saving...' : 'Add Internal Note'}
                                    </button>
                                </form>

                                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {notes.map(n => (
                                        <div key={n._id} className="p-4 bg-gray-50 rounded-2xl relative group">
                                            <p className="text-sm text-gray-800 font-medium mb-1">{n.noteText}</p>
                                            <div className="flex items-center justify-between text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                                                <span>{n.addedBy?.name}</span>
                                                <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {notes.length === 0 && <p className="text-gray-400 text-center text-sm italic py-4">No notes added yet.</p>}
                                </div>
                            </div>
                        </div>

                        {/* Activity Timeline */}
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
                            <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
                                <History className="w-5 h-5 text-gray-400" /> Activity Timeline
                            </h3>
                            <div className="space-y-6 relative before:absolute before:left-2 before:top-2 before:bottom-0 before:w-0.5 before:bg-gray-100">
                                {activities.map((act, idx) => (
                                    <div key={act._id} className="relative pl-8">
                                        <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm flex items-center justify-center ${
                                            act.actionType === 'created' ? 'bg-blue-500' : 
                                            act.actionType === 'assigned' ? 'bg-indigo-500' :
                                            act.actionType === 'status_changed' ? 'bg-emerald-500' : 'bg-gray-400'
                                        }`}></div>
                                        <p className="text-xs font-bold text-gray-900">{act.actionType.replace('_', ' ').toUpperCase()}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{act.details}</p>
                                        <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-400 font-bold uppercase">
                                            <span>{act.performedBy?.name || 'System'}</span>
                                            <span>•</span>
                                            <span>{new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Sub-components
const InfoItem = ({ icon, label, value }) => (
    <div className="flex items-start gap-3">
        <div className="p-2 bg-gray-100 rounded-lg text-gray-400 shrink-0">
            {React.cloneElement(icon, { size: 16 })}
        </div>
        <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</p>
            <p className="text-sm font-bold text-gray-800 leading-tight">{value}</p>
        </div>
    </div>
);

const AcademicCard = ({ label, value }) => (
    <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl hover:border-gray-300 transition-colors group">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest group-hover:text-gray-500">{label}</p>
        <p className="text-sm font-black text-gray-900 mt-1">{value}</p>
    </div>
);

const StatusDropdown = ({ currentStatus, onUpdate }) => {
    const statuses = ['new', 'assigned', 'contacted', 'interested', 'not_interested', 'converted', 'closed'];
    
    return (
        <select 
            value={currentStatus}
            onChange={(e) => onUpdate(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 shadow-sm focus:ring-gray-900 focus:border-gray-900"
        >
            {statuses.map(s => (
                <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>
            ))}
        </select>
    );
};

export default CounsellingDetails;
