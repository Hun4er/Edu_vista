const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { signup, login, getMe, sendOTP, forgotPassword, resetPassword, applyVolunteer } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Rate limiter for authentication routes: 5 attempts per 15 minutes
const authLimiter = (options = {}) => rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { message: 'Too many attempts, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
    ...options
});

router.post('/signup', authLimiter(), signup);
router.post('/login', authLimiter(), login);
router.get('/me', protect, getMe);
router.post('/send-otp', authLimiter({ max: 3 }), sendOTP);
router.post('/forgot-password', authLimiter(), forgotPassword);
router.post('/reset-password', authLimiter(), resetPassword);
router.post('/apply-volunteer', protect, applyVolunteer);

module.exports = router;
