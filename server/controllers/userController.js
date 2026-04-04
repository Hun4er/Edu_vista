const User = require('../models/User');
const Application = require('../models/Application');
const College = require('../models/College');

// @desc    Get all users (admin)
// @route   GET /api/users
// @access  Admin
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
// @access  Admin
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.role === 'admin') {
            return res.status(400).json({ message: 'Cannot delete admin users' });
        }

        // Delete user's applications too
        await Application.deleteMany({ student: user._id });
        await User.findByIdAndDelete(req.params.id);

        res.json({ message: 'User and associated applications deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get dashboard stats (admin)
// @route   GET /api/users/stats
// @access  Admin
exports.getDashboardStats = async (req, res) => {
    try {
        const [totalStudents, totalVolunteers, totalColleges, totalApplications, pendingApplications, approvedApplications, rejectedApplications, pendingColleges] =
            await Promise.all([
                User.countDocuments({ role: 'student' }),
                User.countDocuments({ role: 'volunteer' }),
                College.countDocuments({ status: 'approved' }),
                Application.countDocuments(),
                Application.countDocuments({ status: 'pending' }),
                Application.countDocuments({ status: 'approved' }),
                Application.countDocuments({ status: 'rejected' }),
                College.countDocuments({ status: 'pending' }),
            ]);

        res.json({
            totalStudents,
            totalVolunteers,
            totalColleges,
            totalApplications,
            pendingApplications,
            approvedApplications,
            rejectedApplications,
            pendingColleges,
        });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get all volunteers
// @route   GET /api/users/volunteers
// @access  Public or Protected
exports.getAllVolunteers = async (req, res) => {
    try {
        const volunteers = await User.find({ role: 'volunteer' })
            .select('name email volunteerRating totalRatings avatar college')
            .populate('college', 'name')
            .sort({ volunteerRating: -1 });
        res.json(volunteers);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get volunteers for a specific college
// @route   GET /api/users/volunteers/:collegeId
// @access  Public
exports.getVolunteersByCollege = async (req, res) => {
    try {
        // Guard against invalid ObjectId formats to avoid CastError
        if (!req.params.collegeId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.json([]);
        }

        const volunteers = await User.find({
            role: 'volunteer',
            college: req.params.collegeId,
        })
            .select('name email volunteerRating totalRatings createdAt')
            .sort({ volunteerRating: -1 });

        res.json(volunteers);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Rate a volunteer
// @route   POST /api/users/volunteers/:id/rate
// @access  Student (logged in)
exports.rateVolunteer = async (req, res) => {
    try {
        const { rating } = req.body;
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        }

        const volunteer = await User.findById(req.params.id);
        if (!volunteer || volunteer.role !== 'volunteer') {
            return res.status(404).json({ message: 'Volunteer not found' });
        }

        // Calculate new average rating
        const newTotal = volunteer.totalRatings + 1;
        const newRating = ((volunteer.volunteerRating * volunteer.totalRatings) + rating) / newTotal;

        volunteer.volunteerRating = Math.round(newRating * 10) / 10;
        volunteer.totalRatings = newTotal;
        await volunteer.save();

        res.json({
            message: 'Rating submitted',
            volunteerRating: volunteer.volunteerRating,
            totalRatings: volunteer.totalRatings,
        });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};
