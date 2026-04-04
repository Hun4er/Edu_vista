import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import API from '../api/axios';
import toast from 'react-hot-toast';

const Signup = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('student');
    const [selectedCollege, setSelectedCollege] = useState('');
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [otp, setOtp] = useState('');
    const [showOTPStep, setShowOTPStep] = useState(false);
    const { signup, user } = useAuth();
    const navigate = useNavigate();

    // Redirect if already logged in
    useEffect(() => {
        if (user) {
            if (user.role === 'admin') {
                navigate('/admin/dashboard', { replace: true });
            } else {
                navigate('/', { replace: true });
            }
        }
    }, [user, navigate]);

    // Fetch colleges when volunteer role is selected
    useEffect(() => {
        if (role === 'volunteer' && colleges.length === 0) {
            const fetchColleges = async () => {
                try {
                    const { data } = await API.get('/colleges?limit=50');
                    setColleges(data.colleges || data);
                } catch (err) {
                    console.error('Failed to load colleges');
                }
            };
            fetchColleges();
        }
    }, [role, colleges.length]);

    const handleSendOTP = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            return toast.error('Passwords do not match');
        }
        if (password.length < 6) {
            return toast.error('Password must be at least 6 characters');
        }
        if (role === 'volunteer' && !selectedCollege) {
            return toast.error('Please select your college');
        }

        setLoading(true);
        try {
            await API.post('/auth/send-otp', { email, type: 'signup' });
            toast.success('Verification code sent to your email!');
            setShowOTPStep(true);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send verification code');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!otp) {
            return toast.error('Please enter the 6-digit verification code');
        }

        setLoading(true);
        try {
            await signup(
                name,
                email,
                password,
                role,
                role === 'volunteer' ? selectedCollege : null,
                otp
            );
            toast.success('Account created successfully!');
            navigate('/', { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50 pt-16 px-4 py-8">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 mb-6">
                        <Logo size="lg" />
                    </Link>
                    <h1 className="text-2xl font-bold text-dark-900">
                        {showOTPStep ? 'Verify your email' : 'Create your account'}
                    </h1>
                    <p className="text-dark-500 mt-1">
                        {showOTPStep 
                            ? `We've sent a code to ${email}`
                            : 'Start exploring colleges today — it\'s free'}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-glass border border-dark-100 p-6 sm:p-8">
                    {!showOTPStep ? (
                        <>
                            {/* Role Picker */}
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-dark-700 mb-2">I want to join as</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => { setRole('student'); setSelectedCollege(''); }}
                                        className={`p-3 rounded-xl border-2 text-center transition-all ${role === 'student'
                                            ? 'border-primary-500 bg-primary-50 shadow-md'
                                            : 'border-dark-200 hover:border-dark-300 bg-white'
                                            }`}
                                    >
                                        <span className="text-2xl block mb-1">🎓</span>
                                        <span className={`text-sm font-semibold ${role === 'student' ? 'text-primary-700' : 'text-dark-600'}`}>Student</span>
                                        <p className="text-[10px] text-dark-400 mt-0.5">Explore & apply to colleges</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setRole('volunteer')}
                                        className={`p-3 rounded-xl border-2 text-center transition-all ${role === 'volunteer'
                                            ? 'border-emerald-500 bg-emerald-50 shadow-md'
                                            : 'border-dark-200 hover:border-dark-300 bg-white'
                                            }`}
                                    >
                                        <span className="text-2xl block mb-1">🤝</span>
                                        <span className={`text-sm font-semibold ${role === 'volunteer' ? 'text-emerald-700' : 'text-dark-600'}`}>Volunteer</span>
                                        <p className="text-[10px] text-dark-400 mt-0.5">Guide students about your college</p>
                                    </button>
                                </div>
                            </div>

                            <form onSubmit={handleSendOTP} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-dark-700 mb-1.5">Full Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your full name"
                                        className="input-field"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-dark-700 mb-1.5">Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="input-field"
                                        required
                                    />
                                </div>

                                {role === 'volunteer' && (
                                    <div className="animate-fade-in">
                                        <label className="block text-sm font-medium text-dark-700 mb-1.5">
                                            🏛️ Which college are you from?
                                        </label>
                                        <select
                                            value={selectedCollege}
                                            onChange={(e) => setSelectedCollege(e.target.value)}
                                            className="input-field"
                                            required
                                        >
                                            <option value="">Select your college</option>
                                            {colleges.map((c) => (
                                                <option key={c._id} value={c._id}>
                                                    {c.name} — {c.location}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-dark-700 mb-1.5">Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Minimum 6 characters"
                                            className="input-field pr-12"
                                            required
                                            minLength={6}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 text-sm"
                                        >
                                            {showPassword ? '🙈' : '👁️'}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-dark-700 mb-1.5">Confirm Password</label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Re-enter your password"
                                        className="input-field"
                                        required
                                    />
                                </div>
                                <button type="submit" className={`w-full !py-3 ${role === 'volunteer' ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold rounded-xl shadow-md' : 'btn-primary'}`} disabled={loading}>
                                    {loading ? 'Sending OTP...' : role === 'volunteer' ? '🤝 Join as Volunteer' : 'Create Account'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="text-center">
                                <label className="block text-sm font-medium text-dark-700 mb-4">Enter the 6-digit code</label>
                                <input
                                    type="text"
                                    maxLength="6"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                    className="text-center text-3xl font-bold tracking-[1rem] py-3 w-full border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:ring-0 transition-all outline-none"
                                    placeholder="000000"
                                    required
                                />
                            </div>
                            <div className="space-y-4">
                                <button type="submit" className="w-full btn-primary !py-3" disabled={loading}>
                                    {loading ? 'Verifying...' : 'Verify & Create Account'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowOTPStep(false)}
                                    className="w-full text-sm font-medium text-dark-500 hover:text-dark-700 transition-colors"
                                >
                                    ← Back to details
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                <p className="text-center text-sm text-dark-500 mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary-600 font-semibold hover:underline">Log in</Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
