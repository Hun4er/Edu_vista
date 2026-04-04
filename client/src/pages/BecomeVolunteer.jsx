import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const BecomeVolunteer = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        college: searchParams.get('college') || '',
        motivation: '',
        course: '',
        year: ''
    });

    // Update college if query param changes
    useEffect(() => {
        const collegeParam = searchParams.get('college');
        if (collegeParam) {
            setFormData(prev => ({ ...prev, college: collegeParam }));
        }
    }, [searchParams]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Updated Endpoint to match 'volunteer-applications' from main project
            await API.post('/auth/apply-volunteer', formData); 
            setSuccess(true);
            toast.success('Application submitted successfully!');
            setTimeout(() => navigate('/student/dashboard'), 3000);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 pt-24 flex items-center justify-center px-4">
                <div className="max-w-md w-full text-center bg-white p-10 rounded-3xl shadow-xl border border-green-100">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <span className="text-4xl">✅</span>
                    </div>
                    <h1 className="text-3xl font-black text-dark-900 mb-4">Application Submitted!</h1>
                    <p className="text-dark-500 mb-8 text-lg leading-relaxed">
                        Thank you for applying to be a volunteer. Our admin team will review your application soon.
                    </p>
                    <div className="p-4 bg-gray-50 rounded-2xl text-sm font-medium text-dark-400">
                        Redirecting to dashboard in a few seconds...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-20 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-black text-dark-900 mb-4">Become a Volunteer</h1>
                    <p className="text-lg text-dark-500">
                        Help students by sharing your authentic college experience.
                    </p>
                </div>

                <div className="bg-white rounded-3xl p-8 sm:p-10 border border-dark-100 shadow-glass">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div>
                            <label className="block text-sm font-bold text-dark-700 mb-2.5">Your College Name</label>
                            <input
                                type="text"
                                placeholder="E.g., Indian Institute of Technology, Delhi"
                                value={formData.college}
                                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                                className="input-field"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-dark-700 mb-2.5">Course / Major</label>
                                <input
                                    type="text"
                                    placeholder="E.g., B.Tech CSE"
                                    value={formData.course}
                                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                                    className="input-field"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-dark-700 mb-2.5">Year of Study</label>
                                <select
                                    value={formData.year}
                                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                    className="input-field"
                                    required
                                >
                                    <option value="">Select current year</option>
                                    <option value="1st">1st Year</option>
                                    <option value="2nd">2nd Year</option>
                                    <option value="3rd">3rd Year</option>
                                    <option value="4th">4th Year</option>
                                    <option value="Alumni">Alumni</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-dark-700 mb-2.5">Why do you want to help?</label>
                            <textarea
                                rows="5"
                                placeholder="Tell us about your motivation to guide future students..."
                                value={formData.motivation}
                                onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
                                className="input-field resize-none leading-relaxed"
                                required
                                minLength={50}
                            />
                            <p className="mt-2 text-xs text-dark-400">At least 50 characters required.</p>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary !py-4 text-lg font-bold shadow-xl shadow-primary-200"
                            >
                                {loading ? (
                                    <div className="flex items-center justify-center gap-3">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Submitting...
                                    </div>
                                ) : (
                                    'Submit Application'
                                )}
                            </button>
                        </div>

                        <p className="text-center text-xs text-dark-400">
                            By submitting, you agree to provide authentic information and adhere to our community guidelines.
                        </p>
                    </form>
                </div>
                
                <div className="mt-8 text-center">
                    <Link to="/student/dashboard" className="text-dark-400 hover:text-dark-600 font-medium transition-colors">
                        ← Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default BecomeVolunteer;
