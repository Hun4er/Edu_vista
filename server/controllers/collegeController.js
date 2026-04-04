const mongoose = require('mongoose');
const College = require('../models/College');
const Course = require('../models/Course');
const CollegeCourse = require('../models/CollegeCourse');

// @desc    Get all colleges with search, filter, sort, pagination
// @route   GET /api/colleges
// @access  Public
exports.getColleges = async (req, res) => {
    try {
        const { search, location, minFees, maxFees, minRating, sort, page = 1, limit = 9, status, course, stream } = req.query;

        const query = {};

        // Public only sees approved colleges ALWAYS
        query.status = 'approved';

        // Search by name or location
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } },
            ];
        }

        // Filter by location
        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        // Filter by fee range
        if (minFees || maxFees) {
            query.fees = {};
            if (minFees) query.fees.$gte = Number(minFees);
            if (maxFees) query.fees.$lte = Number(maxFees);
        }

        // Filter by minimum rating
        if (minRating) {
            query.rating = { $gte: Number(minRating) };
        }

        // Filter by course
        if (course) {
            // Check both old string array and new mapping
            const masterCourse = await Course.findOne({ 
                $or: [
                    { name: { $regex: new RegExp(`^${course}$`, 'i') } },
                    { _id: mongoose.Types.ObjectId.isValid(course) ? course : null }
                ]
            });
            
            if (masterCourse) {
                const mappedColleges = await CollegeCourse.find({ courseId: masterCourse._id }).select('collegeId');
                const mappedIds = mappedColleges.map(m => m.collegeId);
                
                query.$or = [
                    { courses: { $regex: new RegExp(course, 'i') } }, // Old string array
                    { _id: { $in: mappedIds } } // New mapping
                ];
            } else {
                query.courses = { $regex: new RegExp(course, 'i') };
            }
        }

        // Filter by stream
        if (stream) {
            query.stream = { $regex: new RegExp(`^${stream}$`, 'i') }; // Exact match ignoring case
        }

        // Sorting
        let sortOption = { createdAt: -1 };
        if (sort === 'fees_asc') sortOption = { fees: 1 };
        else if (sort === 'fees_desc') sortOption = { fees: -1 };
        else if (sort === 'rating_desc') sortOption = { rating: -1 };
        else if (sort === 'rating_asc') sortOption = { rating: 1 };
        else if (sort === 'name_asc') sortOption = { name: 1 };

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        const [colleges, total] = await Promise.all([
            College.find(query).populate('submittedBy', 'name email role').sort(sortOption).skip(skip).limit(limitNum),
            College.countDocuments(query),
        ]);

        res.json({
            colleges,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get volunteer's submitted colleges
// @route   GET /api/colleges/my
// @access  Volunteer
exports.getMyColleges = async (req, res) => {
    try {
        const query = { createdBy: req.user._id, role: 'volunteer' };
        const sortOption = { createdAt: -1 };
        const pageNum = Math.max(1, parseInt(req.query.page || 1));
        const limitNum = Math.min(50, Math.max(1, parseInt(req.query.limit || 9)));
        const skip = (pageNum - 1) * limitNum;

        const [colleges, total] = await Promise.all([
            College.find(query).sort(sortOption).skip(skip).limit(limitNum),
            College.countDocuments(query),
        ]);

        res.json({
            colleges,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get single college by ID
// @route   GET /api/colleges/:id
// @access  Public
exports.getCollegeById = async (req, res) => {
    try {
        const college = await College.findById(req.params.id).populate('submittedBy', 'name email').lean();
        if (!college) {
            return res.status(404).json({ message: 'College not found' });
        }
        
        // Fetch courses through mapping
        const mappings = await CollegeCourse.find({ collegeId: college._id }).populate('courseId').lean();
        const dynamicCourses = mappings.map(m => ({
            ...m.courseId,
            fees: m.fees,
            seats: m.seats,
            eligibility: m.eligibility,
            mappingId: m._id
        }));

        res.json({ ...college, dynamicCourses });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Create a college
// @route   POST /api/colleges
// @access  Admin or Volunteer
exports.createCollege = async (req, res) => {
    try {
        const { dynamicCourses, ...rest } = req.body;
        const collegeData = { ...rest };

        // Volunteer-submitted colleges go to pending, admin-submitted are auto-approved
        if (req.user.role === 'volunteer') {
            collegeData.status = 'pending';
        } else {
            collegeData.status = 'approved';
        }
        collegeData.submittedBy = req.user._id;
        collegeData.createdBy = req.user._id;
        collegeData.role = req.user.role;

        const college = await College.create(collegeData);

        if (dynamicCourses && Array.isArray(dynamicCourses)) {
            for (const c of dynamicCourses) {
                // Find or create master course
                let masterCourse = await Course.findOne({ name: { $regex: new RegExp(`^${c.name}$`, 'i') } });
                if (!masterCourse) {
                    masterCourse = await Course.create({
                        name: c.name,
                        stream: c.stream || 'Other',
                        duration: typeof c.duration === 'number' ? `${c.duration} Years` : (c.duration || 'N/A'),
                        description: c.description || ''
                    });
                }
                
                await CollegeCourse.create({
                    collegeId: college._id,
                    courseId: masterCourse._id,
                    fees: c.annualFee || c.fees || 0,
                    seats: c.seats,
                    eligibility: c.eligibility
                });

                // Sync with legacy string array for backward compatibility
                await College.findByIdAndUpdate(college._id, {
                    $addToSet: { courses: masterCourse.name }
                });
            }
        }

        res.status(201).json(college);
    } catch (error) {
        res.status(400).json({ message: error.message || 'Invalid college data' });
    }
};

// @desc    Update a college
// @route   PUT /api/colleges/:id
// @access  Admin or Volunteer
exports.updateCollege = async (req, res) => {
    try {
        const { dynamicCourses, ...collegeData } = req.body;
        
        // Find existing college first for role validation
        const existingCollege = await College.findById(req.params.id);
        if (!existingCollege) {
            return res.status(404).json({ message: 'College not found' });
        }

        // Enforce volunteer-specific edit rules
        if (req.user.role === 'volunteer') {
            if (existingCollege.createdBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Not authorized to edit this college' });
            }
            if (existingCollege.status !== 'pending') {
                return res.status(400).json({ message: 'You can only edit pending colleges' });
            }
        }

        const college = await College.findByIdAndUpdate(req.params.id, collegeData, {
            new: true,
            runValidators: true,
        }).lean();

        if (dynamicCourses && Array.isArray(dynamicCourses)) {
            await CollegeCourse.deleteMany({ collegeId: college._id });
            for (const c of dynamicCourses) {
                let masterCourse = await Course.findOne({ name: { $regex: new RegExp(`^${c.name}$`, 'i') } });
                if (!masterCourse) {
                    masterCourse = await Course.create({
                        name: c.name,
                        stream: c.stream || 'Other',
                        duration: typeof c.duration === 'number' ? `${c.duration} Years` : (c.duration || 'N/A'),
                        description: c.description || ''
                    });
                }
                
                await CollegeCourse.create({
                    collegeId: college._id,
                    courseId: masterCourse._id,
                    fees: c.annualFee || c.fees || 0,
                    seats: c.seats,
                    eligibility: c.eligibility
                });

                // Sync with legacy string array for backward compatibility
                await College.findByIdAndUpdate(college._id, {
                    $addToSet: { courses: masterCourse.name }
                });
            }
        }

        const mappings = await CollegeCourse.find({ collegeId: college._id }).populate('courseId').lean();
        const updatedCourses = mappings.map(m => ({
            ...m.courseId,
            fees: m.fees,
            seats: m.seats,
            eligibility: m.eligibility,
            mappingId: m._id
        }));
        res.json({ ...college, dynamicCourses: updatedCourses });
    } catch (error) {
        res.status(400).json({ message: error.message || 'Update failed' });
    }
};

// @desc    Delete a college
// @route   DELETE /api/colleges/:id
// @access  Admin or Volunteer
exports.deleteCollege = async (req, res) => {
    try {
        const existingCollege = await College.findById(req.params.id);
        if (!existingCollege) {
            return res.status(404).json({ message: 'College not found' });
        }

        // Enforce volunteer-specific edit/delete rules
        if (req.user.role === 'volunteer') {
            if (existingCollege.createdBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Not authorized to delete this college' });
            }
            if (existingCollege.status !== 'pending') {
                return res.status(400).json({ message: 'You can only delete pending colleges' });
            }
        }

        await College.findByIdAndDelete(req.params.id);
        await CollegeCourse.deleteMany({ collegeId: req.params.id });
        res.json({ message: 'College deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Approve a pending college
// @route   PUT /api/colleges/:id/approve
// @access  Admin
exports.approveCollege = async (req, res) => {
    try {
        const college = await College.findByIdAndUpdate(
            req.params.id,
            { 
                status: 'approved',
                reviewedBy: req.user._id,
                reviewedAt: Date.now()
            },
            { new: true }
        ).populate('submittedBy', 'name email');

        if (!college) {
            return res.status(404).json({ message: 'College not found' });
        }
        res.json({ message: 'College approved successfully', college });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Reject a pending college
// @route   PUT /api/colleges/:id/reject
// @access  Admin
exports.rejectCollege = async (req, res) => {
    try {
        const college = await College.findByIdAndUpdate(
            req.params.id,
            { 
                status: 'rejected',
                reviewedBy: req.user._id,
                reviewedAt: Date.now()
            },
            { new: true }
        ).populate('submittedBy', 'name email');

        if (!college) {
            return res.status(404).json({ message: 'College not found' });
        }
        res.json({ message: 'College rejected', college });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};
