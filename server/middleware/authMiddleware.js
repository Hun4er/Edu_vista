const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes — verify JWT
const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) {
            return res.status(401).json({ message: 'User not found' });
        }
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Not authorized, token invalid' });
    }
};

// Admin-only middleware (strict — no volunteers)
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
};

// Admin or Volunteer middleware (for chat access)
const adminOrVolunteer = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'volunteer')) {
        next();
    } else {
        return res.status(403).json({ message: 'Access denied. Admin or Volunteer only.' });
    }
};

module.exports = { protect, admin, adminOrVolunteer };
