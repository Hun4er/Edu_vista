const Application = require('../models/Application');

// @desc    Apply to a college
// @route   POST /api/applications
// @access  Student
exports.createApplication = async (req, res) => {
    try {
        const { college, course, phone, message } = req.body;

        // Check for duplicate application
        const existing = await Application.findOne({
            student: req.user._id,
            college,
            course,
        });
        if (existing) {
            return res.status(400).json({ message: 'You have already applied to this college for this course' });
        }

        const application = await Application.create({
            student: req.user._id,
            college,
            course,
            phone,
            message,
        });

        const populated = await application.populate([
            { path: 'college', select: 'name location image' },
        ]);

        res.status(201).json(populated);
    } catch (error) {
        res.status(400).json({ message: error.message || 'Application failed' });
    }
};

// @desc    Get current student's applications
// @route   GET /api/applications/my
// @access  Student
exports.getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ student: req.user._id })
            .populate('college', 'name location image fees')
            .sort({ createdAt: -1 });

        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get all applications (admin)
// @route   GET /api/applications
// @access  Admin
exports.getAllApplications = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const query = {};
        if (status && ['pending', 'approved', 'rejected'].includes(status)) {
            query.status = status;
        }

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        const [applications, total] = await Promise.all([
            Application.find(query)
                .populate('student', 'name email')
                .populate('college', 'name location')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            Application.countDocuments(query),
        ]);

        res.json({
            applications,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Update application status
// @route   PATCH /api/applications/:id/status
// @access  Admin
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }

        const application = await Application.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        )
            .populate('student', 'name email')
            .populate('college', 'name location');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        res.json(application);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};
