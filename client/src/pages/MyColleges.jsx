import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { Building2, MapPin, Clock } from 'lucide-react';

const MyColleges = () => {
    const { user } = useAuth();
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== 'volunteer') return;
        
        const fetchMyColleges = async () => {
            try {
                const res = await API.get('/colleges/my');
                setColleges(res.data.colleges);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load your submitted colleges');
            } finally {
                setLoading(false);
            }
        };

        fetchMyColleges();
    }, [user]);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this pending submission?')) return;
        try {
            await API.delete(`/colleges/${id}`);
            toast.success('College submission deleted');
            setColleges(colleges.filter(col => col._id !== id));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Delete failed');
        }
    };

    if (!user || user.role !== 'volunteer') return null;

    if (loading) {
        return (
            <div className="pt-24 pb-16 min-h-[60vh] flex justify-center items-center">
                <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="pt-24 pb-16 min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Submitted Colleges</h1>
                        <p className="text-gray-500">Track the approval status of the colleges you have submitted.</p>
                    </div>
                    <Link
                        to="/volunteer/add-college"
                        className="btn-primary flex items-center gap-2 px-6 py-2.5 rounded-xl whitespace-nowrap"
                    >
                        + Add New College
                    </Link>
                </div>

                {colleges.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                        <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-800 mb-2">No colleges submitted yet</h2>
                        <p className="text-gray-500 mb-6 max-w-md mx-auto">
                            You haven't added any colleges to the platform yet. Start contributing to help students!
                        </p>
                        <Link to="/volunteer/add-college" className="btn-primary inline-flex">
                            Add Your First College
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {colleges.map((college) => (
                            <div key={college._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
                                {/* Status Banner */}
                                <div className={`px-4 py-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide border-b ${
                                    college.status === 'approved' 
                                        ? 'bg-green-50 text-green-700 border-green-100'
                                        : college.status === 'rejected'
                                        ? 'bg-red-50 text-red-700 border-red-100'
                                        : 'bg-yellow-50 text-yellow-700 border-yellow-100'
                                }`}>
                                    <span className="flex items-center gap-1.5">
                                        <span className={`w-2 h-2 rounded-full ${
                                            college.status === 'approved' ? 'bg-green-500' : college.status === 'rejected' ? 'bg-red-500' : 'bg-yellow-500'
                                        }`}></span>
                                        {college.status}
                                    </span>
                                    <span className="text-gray-400 font-medium normal-case flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {new Date(college.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                
                                {/* Image */}
                                <div className="h-40 w-full relative bg-gray-200">
                                    <img 
                                        src={college.image} 
                                        alt={college.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1562774053-701939374585?w=800' }}
                                    />
                                </div>
                                
                                {/* Content */}
                                <div className="p-5 flex flex-col flex-1">
                                    <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{college.name}</h3>
                                    <p className="text-gray-500 text-sm flex items-center gap-1.5 mb-4">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {college.location}
                                    </p>
                                    
                                    <div className="mt-auto grid grid-cols-2 gap-3">
                                        {college.status === 'approved' && (
                                            <Link 
                                                to={`/colleges/${college._id}`}
                                                className="col-span-2 py-2 text-center text-sm font-semibold text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                                            >
                                                View Live Profile
                                            </Link>
                                        )}
                                        {college.status === 'pending' && (
                                            <>
                                                <Link 
                                                    to={`/volunteer/edit-college/${college._id}`}
                                                    className="col-span-1 py-2 flex items-center justify-center text-sm font-semibold text-yellow-700 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
                                                >
                                                    Edit
                                                </Link>
                                                <button 
                                                    onClick={() => handleDelete(college._id)}
                                                    className="col-span-1 py-2 flex items-center justify-center text-sm font-semibold text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        )}
                                        {college.status === 'rejected' && (
                                            <div className="col-span-2 py-2 text-center text-sm font-semibold text-red-700 bg-red-50 rounded-lg">
                                                Submission Rejected
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                
            </div>
        </div>
    );
};

export default MyColleges;
