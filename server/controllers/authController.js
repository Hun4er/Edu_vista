const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OTP = require('../models/OTP');
const VolunteerApplication = require('../models/VolunteerApplication');
const { sendOTPEmail } = require('../services/emailService');

// Helper to generate token
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '30d',
    });
};

// @desc    Send OTP to email
// @route   POST /api/auth/send-otp
exports.sendOTP = async (req, res) => {
    try {
        const { email, type } = req.body;
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        await OTP.findOneAndUpdate(
            { email },
            { otp, createdAt: new Date() },
            { upsert: true, new: true }
        );

        const emailType = type === 'signup' ? 'register' : 'reset';
        const mailSent = await sendOTPEmail(email, otp, emailType);
        
        if (!mailSent) {
            return res.status(500).json({ message: 'Error sending verification email. Check configuration.' });
        }

        res.status(200).json({ success: true, message: "OTP sent successfully" });
    } catch (error) {
        console.error('Send OTP Error:', error);
        res.status(500).json({ message: 'Error sending OTP' });
    }
};

// @desc    Register a new user
// @route   POST /api/auth/signup
exports.signup = async (req, res) => {
    try {
        const { name, email, password, role, college, otp } = req.body;

        // Verify OTP
        const otpRecord = await OTP.findOne({ email });
        if (!otpRecord || otpRecord.otp !== otp) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: role || 'student',
            college: college || null
        });

        // Delete OTP after successful signup
        await OTP.deleteOne({ email });

        const token = generateToken(user._id, user.role);

        res.status(201).json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                college: user.college,
                isApprovedVolunteer: user.isApprovedVolunteer
            }
        });
    } catch (error) {
        console.error('Signup Error:', error);
        res.status(500).json({ message: 'Registration failed' });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = generateToken(user._id, user.role);

        res.json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                college: user.college,
                isApprovedVolunteer: user.isApprovedVolunteer
            }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ message: 'Login failed' });
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'No account found with this email' });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.findOneAndUpdate({ email }, { otp, createdAt: new Date() }, { upsert: true });

        const mailSent = await sendOTPEmail(email, otp, 'reset');
        if (!mailSent) {
            return res.status(500).json({ message: 'Error sending recovery email' });
        }

        res.status(200).json({ message: 'Reset code sent to your email' });
    } catch (error) {
        console.error('Forgot Password Error:', error);
        res.status(500).json({ message: 'Error processing request' });
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const otpRecord = await OTP.findOne({ email });
        if (!otpRecord || otpRecord.otp !== otp) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.password = newPassword;
        await user.save();
        await OTP.deleteOne({ email });

        res.json({ success: true, message: 'Password reset successfully' });
    } catch (error) {
        console.error('Reset Password Error:', error);
        res.status(500).json({ message: 'Reset failed' });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('college', 'name location');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({
            success: true,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                college: user.college,
                isApprovedVolunteer: user.isApprovedVolunteer
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving user data' });
    }
};

// @desc    Apply to be a volunteer
// @route   POST /api/auth/apply-volunteer
exports.applyVolunteer = async (req, res) => {
    try {
        const { college, course, year, motivation } = req.body;
        
        // Check if application already exists
        const existing = await VolunteerApplication.findOne({ user: req.user._id, college });
        if (existing) {
            return res.status(400).json({ message: 'You have already applied for this college' });
        }

        const application = await VolunteerApplication.create({
            user: req.user._id,
            college,
            course,
            year,
            details: motivation
        });

        res.status(201).json({
            success: true,
            message: 'Application submitted successfully',
            application
        });
    } catch (error) {
        console.error('Apply Volunteer Error:', error);
        res.status(500).json({ message: 'Failed to submit application' });
    }
};

// @desc    Logout
// @route   POST /api/auth/logout
exports.logout = async (req, res) => {
    res.status(200).json({ success: true, message: 'Logged out successfully' });
};
