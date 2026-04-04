import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import CollegeForm from '../components/CollegeForm';

const AddCollege = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(!!id);
    
    const defaultForm = {
        name: '', location: '', description: '', fees: '', rating: '', courses: '', stream: '', virtualTourLink: '', image: '',
        established: '', ownership: 'Private', students: '', campusSize: '',
        accreditation: '', ranking: '', indiaRanking: '', globalRanking: '', placementRate: '', highestPackage: '', averagePackage: '', hostel: 'Yes',
        overview: '', highlights: '', admissionProcess: '', recruiters: '',
        cutoffs: [{ category: '', score: '' }],
        dynamicCourses: [{ name: '', duration: '', annualFee: '' }],
        tourImages: []
    };
    const [form, setForm] = useState(defaultForm);

    useEffect(() => {
        if (!id) return;
        
        const fetchCollege = async () => {
            try {
                const { data } = await API.get(`/colleges/${id}`);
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
                toast.error('Failed to load college details.');
                navigate('/my-colleges');
            } finally {
                setLoading(false);
            }
        };

        fetchCollege();
    }, [id, navigate]);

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
                dynamicCourses: form.dynamicCourses.filter(c => c.name.trim() !== ''),
                tourImages: form.tourImages.filter(url => url.trim() !== '')
            };

            if (id) {
                await API.put(`/colleges/${id}`, payload);
                toast.success('🎉 College updated successfully!');
            } else {
                await API.post('/colleges', payload);
                toast.success('🎉 College submitted! It will be visible after admin approval.');
            }
            navigate('/my-colleges');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save college');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="pt-24 pb-16 min-h-[60vh] flex justify-center items-center">
                <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="pt-20 pb-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-dark-900">
                        📚 {id ? 'Edit' : 'Add'} <span className="gradient-text">{id ? 'College Submission' : 'New College'}</span>
                    </h1>
                    <p className="text-dark-500 mt-1">
                        {id ? 'Update your pending submission details below.' : 'Fill in the details to add a college to EduVista.'}
                    </p>
                    {!id && (
                        <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                            <span className="text-amber-600 text-sm mt-0.5">⏳</span>
                            <p className="text-sm text-amber-800">
                                Your submission will be reviewed by an admin before it becomes visible to students.
                            </p>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-2xl shadow-glass border border-dark-100 p-6 sm:p-8">
                    <CollegeForm 
                        form={form} 
                        setForm={setForm} 
                        handleSubmit={handleSubmit} 
                        saving={saving} 
                        editing={!!id} 
                    />
                </div>
            </div>
        </div>
    );
};

export default AddCollege;
