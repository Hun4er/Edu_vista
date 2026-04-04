import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import API from '../api/axios';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password
    const { user } = useAuth();
    const navigate = useNavigate();

    // Redirect if already logged in
    useEffect(() => {
        if (user) {
            const dashPath = user.role === 'admin' ? '/admin/dashboard'
                : (user.role === 'volunteer' || user.isApprovedVolunteer) ? '/volunteer/dashboard'
                    : '/student/dashboard';
            navigate(dashPath, { replace: true });
        }
    }, [user, navigate]);

    const handleSendOTP = async (e) => {
        e.preventDefault();
        if (loading) return;
        setLoading(true);
        try {
            await API.post('/auth/forgot-password', { email });
            toast.success('Recovery code sent to your email!');
            setStep(2);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send recovery code');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            return toast.error('Passwords do not match');
        }
        if (newPassword.length < 6) {
            return toast.error('Password must be at least 6 characters');
        }

        if (loading) return;
        setLoading(true);
        try {
            await API.post('/auth/reset-password', { email, otp, newPassword });
            toast.success('Password reset successfully! You can now log in.');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to reset password');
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
                        {step === 1 ? 'Forgot Password?' : 'Reset Password'}
                    </h1>
                    <p className="text-dark-500 mt-1">
                        {step === 1
                            ? 'No worries, we\'ll send you recovery instructions'
                            : `Enter the code sent to ${email}`}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-glass border border-dark-100 p-6 sm:p-8 animate-fade-in">
                    {step === 1 ? (
                        <form onSubmit={handleSendOTP} className="space-y-5">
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
                            <button type="submit" className="w-full btn-primary !py-3" disabled={loading}>
                                {loading ? 'Sending code...' : 'Send Recovery Code'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleResetPassword} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-dark-700 mb-1.5">Enter 6-digit OTP</label>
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
                            <div>
                                <label className="block text-sm font-medium text-dark-700 mb-1.5">New Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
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
                                <label className="block text-sm font-medium text-dark-700 mb-1.5">Confirm New Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Re-enter new password"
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
                            <div className="space-y-4">
                                <button type="submit" className="w-full btn-primary !py-3" disabled={loading}>
                                    {loading ? 'Resetting...' : 'Reset Password'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="w-full text-sm font-medium text-dark-500 hover:text-dark-700 transition-colors"
                                >
                                    ← Back to email
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                <div className="text-center mt-6">
                    <Link to="/login" className="text-sm font-medium text-primary-600 hover:underline">
                        Return to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
