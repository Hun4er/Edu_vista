import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import CollegeForm from '../../components/CollegeForm';

const ManageColleges = () => {
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const defaultForm = {
        name: '', location: '', description: '', fees: '', rating: '', courses: '', stream: '', virtualTourLink: '', image: '',
        established: '', ownership: 'Private', students: '', campusSize: '',
        accreditation: '', ranking: '', indiaRanking: '', globalRanking: '', placementRate: '', highestPackage: '', averagePackage: '', hostel: 'Yes',
        overview: '',
        highlights: '',
        admissionProcess: '',
        recruiters: '',
        cutoffs: [{ category: '', score: '' }],
        dynamicCourses: [{ name: '', duration: '', annualFee: '' }],
        tourImages: []
    };
    const [form, setForm] = useState(defaultForm);

    const fetchColleges = async () => {
        try {
            const { data } = await API.get('/colleges?limit=50');
            setColleges(data.colleges);
        } catch (err) {
            toast.error('Failed to fetch colleges');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchColleges(); }, []);

    const resetForm = () => {
        setForm(defaultForm);
        setEditing(null);
        setShowForm(false);
    };

    const openEdit = async (college) => {
        setEditing(college._id);
        setShowForm(true);
        try {
            const { data } = await API.get(`/colleges/${college._id}`);
            setForm({
                name: data.name || '',
                location: data.location || '',
                description: data.description || '',
                fees: data.fees || '',
                rating: data.rating || '',
                courses: data.courses?.join(', ') || '',
                stream: data.stream || '',
                virtualTourLink: data.virtualTourLink || '',
                image: data.image || '',
                established: data.established || '',
                ownership: data.ownership || 'Private',
                students: data.students || '',
                campusSize: data.campusSize || '',
                accreditation: data.accreditation || '',
                ranking: data.ranking || '',
                indiaRanking: data.indiaRanking || '',
                globalRanking: data.globalRanking || '',
                placementRate: data.placementRate || '',
                highestPackage: data.highestPackage || '',
                averagePackage: data.averagePackage || '',
                hostel: data.hostel || 'Yes',
                overview: data.overview || '',
                highlights: data.highlights?.join(', ') || '',
                admissionProcess: data.admissionProcess?.join('\n') || '',
                recruiters: data.recruiters?.join(', ') || '',
                cutoffs: data.cutoffs?.length ? data.cutoffs : [{ category: '', score: '' }],
                dynamicCourses: data.dynamicCourses?.length ? data.dynamicCourses : [{ name: '', duration: '', annualFee: '' }],
                tourImages: data.tourImages?.length ? data.tourImages : []
            });
        } catch (err) {
            toast.error('Failed to load full college details');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                fees: Number(form.fees),
                rating: Number(form.rating),
                courses: form.courses ? form.courses.split(',').map((c) => c.trim()).filter(Boolean) : [],
                stream: form.stream.trim(),
                highlights: form.highlights ? form.highlights.split(',').map((h) => h.trim()).filter(Boolean) : [],
                admissionProcess: form.admissionProcess ? form.admissionProcess.split('\n').map((s) => s.trim()).filter(Boolean) : [],
                recruiters: form.recruiters ? form.recruiters.split(',').map((r) => r.trim()).filter(Boolean) : [],
                established: form.established ? Number(form.established) : null,
                indiaRanking: form.indiaRanking ? Number(form.indiaRanking) : null,
                globalRanking: form.globalRanking ? Number(form.globalRanking) : null,
                cutoffs: form.cutoffs.filter(c => c.category.trim() !== ''),
                dynamicCourses: form.dynamicCourses.filter(c => c.name.trim() !== ''), // remove empty rows
                tourImages: form.tourImages.filter(url => url.trim() !== '')
            };

            if (editing) {
                await API.put(`/colleges/${editing}`, payload);
                toast.success('College updated');
            } else {
                await API.post('/colleges', payload);
                toast.success('College added');
            }
            resetForm();
            fetchColleges();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this college?')) return;
        try {
            await API.delete(`/colleges/${id}`);
            toast.success('College deleted');
            fetchColleges();
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    return (
        <div className="pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-dark-900">Manage Colleges</h1>
                        <p className="text-dark-500 mt-1">{colleges.length} colleges total</p>
                    </div>
                    <button
                        onClick={() => { resetForm(); setShowForm(true); }}
                        className="btn-primary"
                    >
                        + Add College
                    </button>
                </div>

                {/* Form Modal */}
                {showForm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-dark-900/60 backdrop-blur-sm">
                        <div className="bg-white rounded-2xl shadow-glass-lg w-full max-w-2xl max-h-[90vh] flex flex-col animate-slide-up">
                            <div className="px-6 py-5 sm:px-8 border-b border-gray-100 flex items-center justify-between shrink-0">
                                <h2 className="text-xl font-bold text-dark-900">{editing ? 'Edit College' : 'Add New College'}</h2>
                                <button onClick={resetForm} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-dark-100 text-dark-400">✕</button>
                            </div>
                            <div className="p-6 sm:p-8 overflow-y-auto">
                                <CollegeForm 
                                    form={form} 
                                    setForm={setForm} 
                                    handleSubmit={handleSubmit} 
                                    saving={saving} 
                                    editing={editing} 
                                    onCancel={resetForm} 
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Table */}
                <div className="bg-white rounded-2xl shadow-glass border border-dark-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead><tr className="bg-dark-50 border-b border-dark-100">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500">College</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500 hidden md:table-cell">Location</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500 hidden sm:table-cell">Fees</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-dark-500 hidden sm:table-cell">Rating</th>
                                <th className="text-right py-3 px-4 text-sm font-semibold text-dark-500">Actions</th>
                            </tr></thead>
                            <tbody>
                                {colleges.map((college) => (
                                    <tr key={college._id} className="border-b border-dark-50 hover:bg-dark-50 transition-colors">
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-3">
                                                <img src={college.image} alt="" className="w-10 h-10 rounded-lg object-cover hidden sm:block" />
                                                <span className="text-sm font-medium text-dark-700 line-clamp-1">{college.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-dark-600 hidden md:table-cell">{college.location}</td>
                                        <td className="py-3 px-4 text-sm text-dark-700 font-medium hidden sm:table-cell">₹{(college.fees / 1000).toFixed(0)}K</td>
                                        <td className="py-3 px-4 text-sm text-amber-600 hidden sm:table-cell">★ {college.rating}</td>
                                        <td className="py-3 px-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => openEdit(college)} className="px-3 py-1.5 text-xs font-medium bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors">Edit</button>
                                                <button onClick={() => handleDelete(college._id)} className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageColleges;
