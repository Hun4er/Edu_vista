const CounsellingRequest = require('../models/CounsellingRequest');
const CounsellingActivity = require('../models/CounsellingActivity');

// @desc    Create a new counselling request
// @route   POST /api/counselling
// @access  Student (logged in)
exports.createCounsellingRequest = async (req, res) => {
    try {
        const existing = await CounsellingRequest.findOne({
            student: req.user._id,
            college: req.body.college,
            status: { $in: ['new', 'assigned', 'contacted', 'interested'] },
        });

        if (existing) {
            return res.status(400).json({
                message: 'You already have an active counselling request for this college',
            });
        }

        const request = await CounsellingRequest.create({
            student: req.user._id,
            ...req.body,
        });

        // Log Activity
        await CounsellingActivity.create({
            requestId: request._id,
            actionType: 'created',
            details: `New counselling request created for ${request.course}`,
            performedBy: req.user._id
        });

        await request.populate('college', 'name location');

        res.status(201).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get student's counselling requests
// @route   GET /api/counselling/my
// @access  Student (logged in)
exports.getMyCounsellingRequests = async (req, res) => {
    try {
        const requests = await CounsellingRequest.find({ student: req.user._id })
            .populate('college', 'name location image')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get all counselling requests (admin)
// @route   GET /api/counselling
// @access  Admin
exports.getAllCounsellingRequests = async (req, res) => {
    try {
        const requests = await CounsellingRequest.find()
            .populate('student', 'name email')
            .populate('college', 'name location')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Update counselling request status (admin)
// @route   PUT /api/counselling/:id
// @access  Admin
exports.updateCounsellingRequest = async (req, res) => {
    try {
        const { status, adminNotes } = req.body;
        const request = await CounsellingRequest.findById(req.params.id);
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (status) request.status = status;
        if (adminNotes !== undefined) request.adminNotes = adminNotes;
        await request.save();

        await request.populate('student', 'name email');
        await request.populate('college', 'name location');

        res.json(request);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};
