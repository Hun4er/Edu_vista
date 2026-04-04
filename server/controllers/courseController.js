const Course = require('../models/Course');
const CollegeCourse = require('../models/CollegeCourse');
const College = require('../models/College');

// @desc    Get all courses (public)
// @route   GET /api/courses
// @access  Public
exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.find({ isActive: { $ne: false } }).sort({ name: 1 });
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Create a master course
// @route   POST /api/admin/courses
// @access  Admin
exports.createCourse = async (req, res) => {
    try {
        const { name, stream, duration, description } = req.body;
        const exists = await Course.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (exists) {
            return res.status(400).json({ message: 'Course already exists' });
        }
        const course = await Course.create({ name, stream, duration, description });
        res.status(201).json(course);
    } catch (error) {
        res.status(400).json({ message: error.message || 'Invalid course data' });
    }
};

// @desc    Update a master course
// @route   PUT /api/admin/courses/:id
// @access  Admin
exports.updateCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    } catch (error) {
        res.status(400).json({ message: error.message || 'Update failed' });
    }
};

// @desc    Soft delete / Deactivate a course
// @route   DELETE /api/admin/courses/:id
// @access  Admin
exports.deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        
        course.isActive = !course.isActive;
        await course.save();
        
        res.json({ message: `Course ${course.isActive ? 'activated' : 'deactivated'} successfully` });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Assign course to college
// @route   POST /api/admin/courses/assign
// @access  Admin
exports.assignCourse = async (req, res) => {
    try {
        const { collegeId, courseId, fees, seats, eligibility } = req.body;
        
        // Check if mapping exists
        let mapping = await CollegeCourse.findOne({ collegeId, courseId });
        if (mapping) {
            mapping.fees = fees;
            mapping.seats = seats;
            mapping.eligibility = eligibility;
            await mapping.save();
        } else {
            mapping = await CollegeCourse.create({ collegeId, courseId, fees, seats, eligibility });
        }
        
        // Also update the string array in College model for backward compatibility/search if needed
        const course = await Course.findById(courseId);
        if (course) {
            await College.findByIdAndUpdate(collegeId, {
                $addToSet: { courses: course.name }
            });
        }

        res.status(201).json(mapping);
    } catch (error) {
        res.status(400).json({ message: error.message || 'Assignment failed' });
    }
};

// @desc    Get colleges offering a specific course
// @route   GET /api/courses/:id/colleges
// @access  Public
exports.getCourseColleges = async (req, res) => {
    try {
        const mappings = await CollegeCourse.find({ courseId: req.params.id })
            .populate('collegeId')
            .lean();
        
        const colleges = mappings.map(m => ({
            ...m.collegeId,
            courseFees: m.fees,
            courseSeats: m.seats,
            courseEligibility: m.eligibility
        }));
        
        res.json(colleges);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error' });
    }
};
