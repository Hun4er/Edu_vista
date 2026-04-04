import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import { 
    BookOpen, 
    Plus, 
    Search, 
    Filter, 
    Edit2, 
    Trash2, 
    ExternalLink, 
    Building2,
    Calendar,
    ChevronRight,
    X,
    CheckCircle2,
    ShieldCheck,
    Database,
    Zap,
    Tag,
    Globe,
    Landmark,
    Briefcase
} from 'lucide-react';

const AdminCourses = () => {
    // Shared Data
    const [masterCourses, setMasterCourses] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // UI Selection State
    const [activeCatalogTab, setActiveCatalogTab] = useState('courses'); // 'courses' | 'colleges'
    const [selectedMaster, setSelectedMaster] = useState(null);
    const [selectedCollege, setSelectedCollege] = useState(null);
    const [mappings, setMappings] = useState([]);
    const [mappingsLoading, setMappingsLoading] = useState(false);
    
    // UI Global State
    const [showAddForm, setShowAddForm] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    
    // Bulk Creation Form State
    const [masterFormData, setMasterFormData] = useState({
        name: '',
        stream: '',
        duration: '',
        description: '',
        status: 'active',
        selectedColleges: [], 
        fees: '',
        seats: ''
    });

    const [collegeSearch, setCollegeSearch] = useState('');

    const fetchData = async () => {
        try {
            const [masterRes, collegesRes] = await Promise.all([
                API.get('/admin/master-courses'),
                API.get('/colleges?limit=1000')
            ]);
            setMasterCourses(masterRes.data);
            setColleges(collegesRes.data.colleges || []);
        } catch (err) {
            toast.error('Failed to load system data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // Initial item selection
    useEffect(() => {
        if (activeCatalogTab === 'courses' && masterCourses.length > 0 && !selectedMaster) {
            setSelectedMaster(masterCourses[0]);
            setSelectedCollege(null);
        } else if (activeCatalogTab === 'colleges' && colleges.length > 0 && !selectedCollege) {
            setSelectedCollege(colleges[0]);
            setSelectedMaster(null);
        }
    }, [activeCatalogTab, masterCourses, colleges]);

    // Data synchronization based on selection
    useEffect(() => {
        if (selectedMaster) fetchMappings('course', selectedMaster._id);
    }, [selectedMaster]);

    useEffect(() => {
        if (selectedCollege) fetchMappings('college', selectedCollege._id);
    }, [selectedCollege]);

    const fetchMappings = async (type, id) => {
        setMappingsLoading(true);
        try {
            const endpoint = type === 'course' 
                ? `/admin/master-courses/${id}/colleges` 
                : `/admin/college/${id}/courses`;
            const { data } = await API.get(endpoint);
            setMappings(data);
        } catch (err) {
            toast.error(`Failed to load ${type} mappings`);
        } finally {
            setMappingsLoading(false);
        }
    };

    const normalize = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

    const handleMasterSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...masterFormData,
                fees: Number(masterFormData.fees),
                seats: Number(masterFormData.seats)
            };
            await API.post('/admin/master-courses', payload);
            toast.success('Course created and institutions mapped successfully!');
            setShowAddForm(false);
            setMasterFormData({ 
                name: '', stream: '', duration: '', description: '', status: 'active', 
                selectedColleges: [], fees: '', seats: '' 
            });
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Creation failed');
        }
    };

    const toggleCollegeSelection = (college) => {
        const isSelected = masterFormData.selectedColleges.includes(college._id);
        const updated = isSelected 
            ? masterFormData.selectedColleges.filter(id => id !== college._id)
            : [...masterFormData.selectedColleges, college._id];
        setMasterFormData({ ...masterFormData, selectedColleges: updated });
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    const filteredItems = activeCatalogTab === 'courses' 
        ? masterCourses.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
        : colleges.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const searchedColleges = colleges.filter(c => 
        c.name.toLowerCase().includes(collegeSearch.toLowerCase()) && 
        !masterFormData.selectedColleges.includes(c._id)
    ).slice(0, 5);

    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full">
            <div className="max-w-7xl mx-auto flex flex-col h-[calc(100vh-140px)]">
                
                {/* Header Section */}
                <div className="mb-6 flex flex-col sm:flex-row items-end sm:items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-purple-100 rounded-3xl">
                            <Briefcase className="text-purple-600 w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">System Infrastructure</h1>
                            <p className="text-gray-500 font-medium">Coordinate master courses and institutional networks.</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => { setShowAddForm(true); setSelectedMaster(null); setSelectedCollege(null); }}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-2xl font-black flex items-center gap-2 transition-all shadow-xl hover:shadow-purple-500/20 active:scale-95"
                        >
                            <Plus className="w-5 h-5" /> Bulk Enroll Program
                        </button>
                    </div>
                </div>

                {/* Main Split Layout */}
                <div className="flex flex-1 gap-8 min-h-0">
                    
                    {/* Left Pane: Dual Tabbed Sidebar */}
                    <div className="w-full lg:w-1/3 flex flex-col bg-white rounded-[40px] border border-gray-200 shadow-sm overflow-hidden glassmorphism">
                        <div className="p-2 border-b border-gray-100 flex gap-1 bg-gray-50/50">
                            <button 
                                onClick={() => setActiveCatalogTab('courses')}
                                className={`flex-1 py-3.5 rounded-[28px] text-[11px] font-black uppercase tracking-widest transition-all ${activeCatalogTab === 'courses' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                Master Courses
                            </button>
                            <button 
                                onClick={() => setActiveCatalogTab('colleges')}
                                className={`flex-1 py-3.5 rounded-[28px] text-[11px] font-black uppercase tracking-widest transition-all ${activeCatalogTab === 'colleges' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                Available Colleges
                            </button>
                        </div>

                        <div className="p-5 border-b border-gray-100 shrink-0">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-purple-500 transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder={`Search ${activeCatalogTab}...`} 
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50/50 border-0 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-purple-500/10 transition-all placeholder:text-gray-400 shadow-inner"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
                            <div className="space-y-2">
                                {filteredItems.map(item => (
                                    <div 
                                        key={item._id}
                                        onClick={() => {
                                            if (activeCatalogTab === 'courses') { setSelectedMaster(item); setSelectedCollege(null); }
                                            else { setSelectedCollege(item); setSelectedMaster(null); }
                                            setShowAddForm(false);
                                        }}
                                        className={`p-4 rounded-3xl flex items-center gap-3 transition-all cursor-pointer group relative overflow-hidden ${
                                            (selectedMaster?._id === item._id || selectedCollege?._id === item._id) ? 'bg-gray-900 shadow-xl' : 'hover:bg-purple-50'
                                        }`}
                                    >
                                        {(selectedMaster?._id === item._id || selectedCollege?._id === item._id) && (
                                            <div className="absolute left-0 top-0 w-1.5 h-full bg-purple-500" />
                                        )}
                                        {activeCatalogTab === 'colleges' && (
                                            <div className="w-10 h-10 rounded-xl overflow-hidden border border-gray-100 shrink-0">
                                                <img src={item.image} alt="" className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                        <div className="min-w-0 z-10 flex-1">
                                            <h3 className={`font-black tracking-tight truncate text-sm ${(selectedMaster?._id === item._id || selectedCollege?._id === item._id) ? 'text-white' : 'text-gray-900'}`}>{item.name}</h3>
                                            <div className="flex items-center gap-3 mt-1 text-[9px] font-black uppercase tracking-wider">
                                                <span className={(selectedMaster?._id === item._id || selectedCollege?._id === item._id) ? 'text-purple-400' : 'text-purple-600'}>
                                                    {activeCatalogTab === 'courses' ? item.stream : item.location}
                                                </span>
                                            </div>
                                        </div>
                                        <ChevronRight className={`w-4 h-4 transition-transform ${(selectedMaster?._id === item._id || selectedCollege?._id === item._id) ? 'text-purple-500 rotate-90' : 'text-gray-200 group-hover:translate-x-1'}`} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Pane: Multi-Conditional Details */}
                    <div className="hidden lg:flex lg:w-2/3 flex-col bg-white rounded-[40px] border border-gray-200 shadow-sm overflow-hidden relative">
                        {showAddForm ? (
                            /* --- BULK CREATE VIEW --- */
                            <div className="p-8 h-full flex flex-col bg-white animate-slide-up">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-3">
                                        <div className="p-3 bg-purple-100 rounded-2xl text-purple-600"><Globe className="w-5 h-5" /></div>
                                        <h2 className="text-2xl font-black text-gray-900 leading-none">Global Deployment</h2>
                                    </div>
                                    <button onClick={() => setShowAddForm(false)} className="p-3 hover:bg-gray-100 rounded-2xl text-gray-500 transition-all"><X className="w-6 h-6" /></button>
                                </div>
                                <form onSubmit={handleMasterSubmit} className="flex-1 overflow-y-auto pr-4 custom-scrollbar pb-10 space-y-8">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">Standard Course Title</label>
                                                <input type="text" required value={masterFormData.name} onChange={(e) => setMasterFormData({...masterFormData, name: e.target.value})} className="w-full px-6 py-4 bg-gray-50 border-0 rounded-2xl font-bold shadow-inner" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">Stream</label>
                                                    <select required value={masterFormData.stream} onChange={(e) => setMasterFormData({...masterFormData, stream: e.target.value})} className="w-full px-6 py-4 bg-gray-50 border-0 rounded-2xl font-bold">
                                                        <option value="">Select</option>
                                                        <option value="Engineering">Engineering</option>
                                                        <option value="Management">Management</option>
                                                        <option value="Medicine">Medicine</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">Duration (Y)</label>
                                                    <input type="number" required value={masterFormData.duration} onChange={(e) => setMasterFormData({...masterFormData, duration: e.target.value})} className="w-full px-6 py-4 bg-gray-50 border-0 rounded-2xl font-bold" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">Description</label>
                                                <textarea rows="4" value={masterFormData.description} onChange={(e) => setMasterFormData({...masterFormData, description: e.target.value})} className="w-full px-6 py-4 bg-gray-50 border-0 rounded-2xl font-bold shadow-inner resize-none"></textarea>
                                            </div>
                                        </div>
                                        <div className="space-y-6 p-6 bg-purple-50/30 rounded-[32px] border border-purple-50 shadow-inner">
                                            <label className="block text-[11px] font-black text-purple-600 uppercase tracking-widest mb-2">Target Institutions</label>
                                            <div className="relative">
                                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                                <input type="text" placeholder="Search to add..." className="w-full pl-10 pr-4 py-3 bg-white rounded-xl text-xs font-bold" value={collegeSearch} onChange={(e) => setCollegeSearch(e.target.value)} />
                                                {collegeSearch && (
                                                    <div className="absolute top-full w-full mt-2 bg-white rounded-2xl shadow-2xl z-20 overflow-hidden">
                                                        {searchedColleges.map(c => (
                                                            <div key={c._id} onClick={() => { toggleCollegeSelection(c); setCollegeSearch(''); }} className="p-3 hover:bg-purple-50 flex items-center gap-3 cursor-pointer">
                                                                <img src={c.image} alt="" className="w-8 h-8 rounded-lg object-cover" />
                                                                <span className="text-[11px] font-black text-gray-700">{c.name}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap gap-2 min-h-[120px] content-start">
                                                {masterFormData.selectedColleges.map(id => (
                                                    <div key={id} className="bg-white border-2 border-purple-100 text-purple-600 px-3 py-2 rounded-xl flex items-center gap-2 shadow-sm animate-fade-in text-[10px] font-black">
                                                        <span className="truncate max-w-[120px]">{colleges.find(c => c._id === id)?.name}</span>
                                                        <button onClick={() => toggleCollegeSelection({_id: id})}><X className="w-3 h-3" /></button>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <input type="number" placeholder="Base Fees" value={masterFormData.fees} onChange={(e) => setMasterFormData({...masterFormData, fees: e.target.value})} className="w-full px-4 py-3 rounded-xl text-xs font-bold" />
                                                <input type="number" placeholder="Base Intake" value={masterFormData.seats} onChange={(e) => setMasterFormData({...masterFormData, seats: e.target.value})} className="w-full px-4 py-3 rounded-xl text-xs font-bold" />
                                            </div>
                                        </div>
                                    </div>
                                    <button type="submit" className="w-full bg-gray-900 text-white font-black py-5 rounded-[24px] hover:bg-black transition-all flex items-center justify-center gap-3 active:scale-95 shadow-2xl shadow-gray-200">
                                        <Zap className="w-6 h-6 text-purple-400" /> Execute Enrollment
                                    </button>
                                </form>
                            </div>
                        ) : selectedMaster ? (
                            /* --- MASTER COURSE DETAIL VIEW --- */
                            <div className="flex flex-col h-full animate-fade-in bg-white">
                                <div className="p-10 border-b border-gray-100 bg-gray-50/50">
                                    <div className="flex items-center gap-3 mb-6">
                                        <span className="bg-white text-purple-600 text-[10px] font-black tracking-widest uppercase px-3 py-1.5 rounded-xl border border-purple-100">{selectedMaster.stream}</span>
                                        <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{selectedMaster.duration}Y Program</span>
                                    </div>
                                    <h2 className="text-5xl font-black text-gray-900 leading-tight mb-4">{selectedMaster.name}</h2>
                                    <p className="text-gray-500 font-medium max-w-2xl text-lg">{selectedMaster.description || "Standard catalog entry."}</p>
                                </div>
                                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                                    <h3 className="text-xs font-black text-gray-300 uppercase tracking-[0.2em] mb-10 flex items-center gap-5">Institutional Mappings <span className="h-px flex-1 bg-gray-100" /></h3>
                                    {mappingsLoading ? <div className="py-20 flex justify-center"><Loader /></div> : 
                                     mappings.length > 0 ? (
                                         <div className="grid grid-cols-1 gap-6">
                                             {mappings.map(map => (
                                                 <div key={map._id} className="p-6 bg-white border border-gray-100 rounded-[32px] flex items-center justify-between shadow-sm hover:border-purple-200 transition-all hover:shadow-2xl hover:shadow-purple-500/5 group">
                                                     <div className="flex items-center gap-5">
                                                         <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-inner border border-gray-100"><img src={map.collegeId?.image} className="w-full h-full object-cover" /></div>
                                                         <div>
                                                             <h4 className="font-black text-gray-900 text-xl">{map.collegeId?.name}</h4>
                                                             <p className="text-gray-400 text-xs font-bold mt-1">₹{map.fees?.toLocaleString()} / Seat • {map.seats || 'Unlimited'}</p>
                                                         </div>
                                                     </div>
                                                     <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all">
                                                         <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${map.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>{map.status}</div>
                                                         <button className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:text-gray-900"><Edit2 className="w-4 h-4" /></button>
                                                     </div>
                                                 </div>
                                             ))}
                                         </div>
                                     ) : <div className="text-center py-20 bg-gray-50 rounded-[48px] border-2 border-dashed border-gray-200 text-gray-300 font-black">No mappings defined.</div>}
                                </div>
                            </div>
                        ) : selectedCollege ? (
                            /* --- COLLEGE DETAIL VIEW --- */
                            <div className="flex flex-col h-full animate-fade-in bg-white">
                                <div className="p-10 border-b border-gray-100 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none"><Landmark className="w-64 h-64" /></div>
                                    <div className="flex items-center gap-5 mb-8">
                                        <div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-white shadow-2xl"><img src={selectedCollege.image} className="w-full h-full object-cover" /></div>
                                        <div>
                                            <h2 className="text-4xl font-black text-gray-900 tracking-tight leading-none mb-3">{selectedCollege.name}</h2>
                                            <div className="flex items-center gap-3">
                                                <span className="flex items-center gap-2 text-[11px] font-black text-purple-600 tracking-widest uppercase"><Globe className="w-4 h-4" /> {selectedCollege.location}</span>
                                                <span className="text-gray-300">•</span>
                                                <span className="text-[11px] font-black text-gray-400 tracking-widest uppercase">{selectedCollege.status} INSTITUTION</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                                    <h3 className="text-xs font-black text-gray-300 uppercase tracking-[0.2em] mb-10 flex items-center gap-5">Active Course Portfolio <span className="h-px flex-1 bg-gray-100" /></h3>
                                    {mappingsLoading ? <div className="py-20 flex justify-center"><Loader /></div> : 
                                     mappings.length > 0 ? (
                                         <div className="grid grid-cols-2 gap-4">
                                             {mappings.map(map => (
                                                 <div key={map._id} className="p-6 bg-gray-50/50 border border-transparent rounded-[28px] hover:bg-white hover:border-purple-200 transition-all hover:shadow-xl hover:shadow-purple-500/5 group relative">
                                                     <div className="flex items-start justify-between">
                                                         <div>
                                                             <h4 className="font-black text-gray-900 text-lg leading-tight mb-2">{map.courseId?.name}</h4>
                                                             <div className="flex items-center gap-3">
                                                                 <span className="text-[10px] font-black text-purple-500 uppercase tracking-widest">{map.courseId?.stream}</span>
                                                                 <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{map.fees?.toLocaleString()} / Year</span>
                                                             </div>
                                                         </div>
                                                         <div className={`p-2 rounded-full ${map.status === 'active' ? 'bg-emerald-400' : 'bg-red-400'} shadow-sm shadow-inner mt-1`} />
                                                     </div>
                                                 </div>
                                             ))}
                                         </div>
                                     ) : <div className="text-center py-20 bg-gray-50 rounded-[48px] border-2 border-dashed border-gray-200 text-gray-300 font-black">This institution has no established master courses.</div>}
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>

            <style>{`
                .glassmorphism { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px); }
                .custom-scrollbar::-webkit-scrollbar { width: 5px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
                @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
                @keyframes slide-up { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .animate-fade-in { animation: fade-in 0.4s ease-out; }
                .animate-slide-up { animation: slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
            `}</style>
        </div>
    );
};

export default AdminCourses;
