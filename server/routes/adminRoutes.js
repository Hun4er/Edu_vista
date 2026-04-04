const express = require('express');
const router = express.Router();
const User = require('../models/User');
const College = require('../models/College');
const CounsellingRequest = require('../models/CounsellingRequest');
const CounsellingNote = require('../models/CounsellingNote');
const CounsellingActivity = require('../models/CounsellingActivity');
const Course = require('../models/Course');
const { protect, admin } = require('../middleware/authMiddleware');
const { createCourse, updateCourse, deleteCourse, assignCourse } = require('../controllers/courseController');
const VolunteerApplication = require('../models/VolunteerApplication');
const Volunteer = require('../models/Volunteer');
const MasterCourse = require('../models/MasterCourse');
const CollegeCourseMapping = require('../models/CollegeCourseMapping');





// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', protect, admin, async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalVolunteers = await User.countDocuments({ role: 'volunteer' });
        const totalColleges = await College.countDocuments();
        const totalCourses = await Course.countDocuments();
        const totalCounsellingRequests = await CounsellingRequest.countDocuments();
        
        // Bonus metrics
        const pendingVolunteers = await User.countDocuments({ role: 'volunteer', isApprovedVolunteer: false });
        const activeRequests = await CounsellingRequest.countDocuments({ status: { $in: ['new', 'assigned', 'contacted', 'interested'] } });

        res.json({
            totalStudents,
            totalVolunteers,
            totalColleges,
            totalCourses,
            totalCounsellingRequests,
            pendingVolunteers,
            activeRequests
        });
    } catch (error) {
        console.error('Admin Stats Error:', error);
        res.status(500).json({ message: 'Server error retrieving stats' });
    }
});

// @desc    Get Recent Platform Activity
// @route   GET /api/admin/recent-activity
// @access  Private/Admin
router.get('/recent-activity', protect, admin, async (req, res) => {
    try {
        // Fetch latest users
        const latestUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('name role createdAt');
        
        // Fetch latest colleges
        const latestColleges = await College.find().sort({ createdAt: -1 }).limit(5).select('name location status createdAt');
        
        // Fetch latest counselling requests
        const latestRequests = await CounsellingRequest.find().sort({ createdAt: -1 }).limit(5).select('fullName course status createdAt');

        // Normalize and combine into an activity feed
        const activities = [];

        latestUsers.forEach(u => {
            activities.push({
                _id: u._id,
                type: 'user',
                title: `New ${u.role} registered`,
                description: `${u.name} joined the platform.`,
                timestamp: u.createdAt
            });
        });

        latestColleges.forEach(c => {
            activities.push({
                _id: c._id,
                type: 'college',
                title: `College ${c.status === 'pending' ? 'submitted' : 'added'}`,
                description: `${c.name} in ${c.location}.`,
                timestamp: c.createdAt
            });
        });

        latestRequests.forEach(r => {
            activities.push({
                _id: r._id,
                type: 'counselling',
                title: 'New Counselling Request',
                description: `${r.fullName} requested help for ${r.course}.`,
                timestamp: r.createdAt
            });
        });

        // Sort globally by timestamp, newest first, and limit to 10
        activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        const recentActivity = activities.slice(0, 10);

        res.json(recentActivity);
    } catch (error) {
        console.error('Admin Recent Activity Error:', error);
        res.status(500).json({ message: 'Server error retrieving recent activity' });
    }
});

// @desc    Get Counselling Requests for Admin Panel
// @route   GET /api/admin/counselling-requests
// @access  Private/Admin
router.get('/counselling-requests', protect, admin, async (req, res) => {
    try {
        const requests = await CounsellingRequest.find()
            .populate('student', 'name email')
            .populate('college', 'name location')
            .populate('assignedTo', 'name email')
            .sort({ createdAt: -1 });

        res.json(requests);
    } catch (error) {
        console.error('Admin Counselling Requests Error:', error);
        res.status(500).json({ message: 'Server error retrieving counselling requests' });
    }
});

// @desc    Get Single Counselling Request Details
// @route   GET /api/admin/counselling/:id
// @access  Private/Admin
router.get('/counselling/:id', protect, admin, async (req, res) => {
    try {
        const request = await CounsellingRequest.findById(req.params.id)
            .populate('student', 'name email phone studentProfile')
            .populate('college', 'name location image')
            .populate('assignedTo', 'name email');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        const notes = await CounsellingNote.find({ requestId: req.params.id })
            .populate('addedBy', 'name email')
            .sort({ createdAt: -1 });

        const activities = await CounsellingActivity.find({ requestId: req.params.id })
            .populate('performedBy', 'name email')
            .sort({ timestamp: -1 });

        res.json({ request, notes, activities });
    } catch (error) {
        console.error('Admin Get Request Detail Error:', error);
        res.status(500).json({ message: 'Server error retrieving request details' });
    }
});

// @desc    Assign Counselling Request
// @route   PATCH /api/admin/counselling/:id/assign
// @access  Private/Admin
router.patch('/counselling/:id/assign', protect, admin, async (req, res) => {
    try {
        const { assignedTo, assignedRole } = req.body;
        const request = await CounsellingRequest.findById(req.params.id);

        if (!request) return res.status(404).json({ message: 'Request not found' });

        request.assignedTo = assignedTo;
        request.assignedRole = assignedRole;
        request.status = 'assigned';
        await request.save();

        // Log Activity
        await CounsellingActivity.create({
            requestId: request._id,
            actionType: 'assigned',
            details: `Assigned to ${assignedRole}: ${assignedTo}`,
            performedBy: req.user._id
        });

        res.json(request);
    } catch (error) {
        res.status(500).json({ message: 'Server error assigning request' });
    }
});

// @desc    Update lead status
// @route   PATCH /api/admin/counselling/:id/status
// @access  Private/Admin
router.patch('/counselling/:id/status', protect, admin, async (req, res) => {
    try {
        const { status } = req.body;
        const request = await CounsellingRequest.findById(req.params.id);

        if (!request) return res.status(404).json({ message: 'Request not found' });

        const oldStatus = request.status;
        request.status = status;
        await request.save();

        // Log Activity
        await CounsellingActivity.create({
            requestId: request._id,
            actionType: 'status_changed',
            details: `Changed status from ${oldStatus} to ${status}`,
            performedBy: req.user._id
        });

        res.json(request);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating status' });
    }
});

// @desc    Add Note to lead
// @route   POST /api/admin/counselling/:id/note
// @access  Private/Admin
router.post('/counselling/:id/note', protect, admin, async (req, res) => {
    try {
        const { noteText } = req.body;
        const note = await CounsellingNote.create({
            requestId: req.params.id,
            addedBy: req.user._id,
            noteText
        });

        // Log Activity
        await CounsellingActivity.create({
            requestId: req.params.id,
            actionType: 'note_added',
            details: 'Added a new internal note',
            performedBy: req.user._id
        });

        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: 'Server error adding note' });
    }
});

// @desc    Get pending colleges for Admin Panel
// @route   GET /api/admin/colleges/pending
// @access  Private/Admin
router.get('/colleges/pending', protect, admin, async (req, res) => {
    try {
        const pendingColleges = await College.find({ status: 'pending' })
            .populate('submittedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(pendingColleges);
    } catch (error) {
        console.error('Admin Pending Colleges Error:', error);
        res.status(500).json({ message: 'Server error retrieving pending colleges' });
    }
});

// @desc    Update specific counselling request
// @route   PUT /api/admin/counselling-requests/:id
// @access  Private/Admin
router.put('/counselling-requests/:id', protect, admin, async (req, res) => {
    try {
        const { status, adminNotes } = req.body;
        
        const request = await CounsellingRequest.findById(req.params.id);
        if(!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if(status) request.status = status;
        if(adminNotes !== undefined) request.adminNotes = adminNotes;
        
        await request.save();

        res.json(request);
    } catch (error) {
        console.error('Admin Update Request Error:', error);
        res.status(500).json({ message: 'Server error updating request' });
    }
});

// @desc    Toggle Volunteer Approval
// @route   PUT /api/admin/volunteers/:id/approve
// @access  Private/Admin
router.put('/volunteers/:id/approve', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if(!user || user.role !== 'volunteer') {
            return res.status(404).json({ message: 'Volunteer not found' });
        }
        
        user.isApprovedVolunteer = !user.isApprovedVolunteer;
        await user.save();
        res.json(user);
    } catch (error) { 
        res.status(500).json({ message: 'Server error toggling volunteer approval' }); 
    }
});

// @desc    Get all volunteer applications
// @route   GET /api/admin/volunteer-applications
// @access  Private/Admin
router.get('/volunteer-applications', protect, admin, async (req, res) => {
    try {
        const applications = await VolunteerApplication.find()
            .populate('user', 'name email')
            .populate('college', 'name image location')
            .sort({ submittedAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching volunteer applications' });
    }
});

// @desc    Approve volunteer application
// @route   PATCH /api/admin/volunteer-applications/:id/approve
// @access  Private/Admin
router.patch('/volunteer-applications/:id/approve', protect, admin, async (req, res) => {
    try {
        const application = await VolunteerApplication.findById(req.params.id).populate('user');
        if (!application) return res.status(404).json({ message: 'Application not found' });

        if (application.status === 'approved') {
            return res.status(400).json({ message: 'Application already approved' });
        }

        // 1. Update Application status
        application.status = 'approved';
        application.reviewedBy = req.user._id;
        application.reviewedAt = Date.now();
        await application.save();

        // 2. Update User role and status
        const user = application.user;
        user.role = 'volunteer';
        user.isApprovedVolunteer = true;
        user.college = application.college;
        await user.save();

        // 3. Create or Update Volunteer Profile
        let volunteer = await Volunteer.findOne({ user: user._id });
        const volunteerData = {
            user: user._id,
            college: application.college,
            fullName: user.name,
            course: application.course,
            year: application.year,
            bio: application.details || 'No motivation statement provided.',
            email: user.email,
            phone: 'N/A', // Defaulting since it's not collected in the application yet
            status: 'approved',
            isAvailable: true
        };

        if (volunteer) {
            Object.assign(volunteer, volunteerData);
            await volunteer.save();
        } else {
            await Volunteer.create(volunteerData);
        }

        res.json({ success: true, message: 'Volunteer application approved successfully' });
    } catch (error) {
        console.error('Approve Volunteer Error:', error);
        res.status(500).json({ message: 'Server error approving volunteer application' });
    }
});

// @desc    Reject volunteer application
// @route   PATCH /api/admin/volunteer-applications/:id/reject
// @access  Private/Admin
router.patch('/volunteer-applications/:id/reject', protect, admin, async (req, res) => {
    try {
        const application = await VolunteerApplication.findById(req.params.id);
        if (!application) return res.status(404).json({ message: 'Application not found' });

        application.status = 'rejected';
        application.reviewedBy = req.user._id;
        application.reviewedAt = Date.now();
        await application.save();

        res.json({ success: true, message: 'Volunteer application rejected' });
    } catch (error) {
        res.status(500).json({ message: 'Server error rejecting volunteer application' });
    }
});


// @desc    Toggle Student Active Status
// @route   PUT /api/admin/students/:id/deactivate
// @access  Private/Admin
router.put('/students/:id/deactivate', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if(!user) return res.status(404).json({ message: 'Student not found' });
        
        // Ensure default fallback if undefined initially based on previous data
        const currentState = user.isActive !== undefined ? user.isActive : true;
        user.isActive = !currentState;
        
        await user.save();
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating student status' });
    }
});

// ==========================================
// MASTER COURSE CATALOG & BULK MAPPING APIs
// ==========================================


/**
 * @desc    Get all master courses
 * @route   GET /api/admin/master-courses
 */
router.get('/master-courses', protect, admin, async (req, res) => {
    try {
        const masterCourses = await MasterCourse.find().sort({ name: 1 });
        res.json(masterCourses);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching master courses' });
    }
});



/**
 * @desc    Create new master course and BULK MAP colleges
 * @route   POST /api/admin/master-courses
 */
router.post('/master-courses', protect, admin, async (req, res) => {
    try {
        const { name, selectedColleges, fees, seats } = req.body;
        const normalized = MasterCourse.normalize(name);
        
        // 1. Check if Course already exists
        let masterCourse = await MasterCourse.findOne({ normalizedName: normalized });
        
        if (!masterCourse) {
            masterCourse = await MasterCourse.create(req.body);
        } else {
            // If editing/duplicate name, we still allow mapping colleges if course exists 
            // but for a strict "Create" we notify
            // For now, let's treat it as a master record creator
        }

        // 2. Multi-College Mapping Logic (Bulk)
        if (selectedColleges && Array.isArray(selectedColleges)) {
            const mappings = [];
            for (const collegeId of selectedColleges) {
                // Check for existing mapping to prevent duplicates (Validation Rule)
                const exists = await CollegeCourseMapping.findOne({ collegeId, courseId: masterCourse._id });
                if (!exists) {
                    mappings.push({
                        collegeId,
                        courseId: masterCourse._id,
                        fees: fees || 0,
                        seats: seats || null,
                        status: 'active',
                        lastUpdated: Date.now()
                    });
                }
            }

            if (mappings.length > 0) {
                await CollegeCourseMapping.insertMany(mappings);
            }
        }

        res.status(201).json(masterCourse);
    } catch (error) {
        console.error('Master Course Create Error:', error);
        res.status(500).json({ message: 'Server error creating master course with mappings' });
    }
});

/**
 * @desc    Get all mappings for a specific master course
 */
router.get('/master-courses/:id/colleges', protect, admin, async (req, res) => {
    try {
        const mappings = await CollegeCourseMapping.find({ courseId: req.params.id })
            .populate('collegeId', 'name image location');
        res.json(mappings);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching mappings' });
    }
});

/**
 * @desc    Update single course-college mapping
 */
router.patch('/college/:collegeId/course/:courseId', protect, admin, async (req, res) => {
    try {
        const mapping = await CollegeCourseMapping.findOneAndUpdate(
            { collegeId: req.params.collegeId, courseId: req.params.courseId },
            { ...req.body, lastUpdated: Date.now() },
            { new: true }
        );
        res.json(mapping);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating mapping' });
    }
});






// @desc    Approve a college
// @route   PATCH /api/admin/college/:id/approve
// @access  Private/Admin
router.patch('/college/:id/approve', protect, admin, async (req, res) => {
    try {
        const college = await College.findById(req.params.id);
        if(!college) return res.status(404).json({ message: 'College not found' });
        
        college.status = 'approved';
        college.reviewedBy = req.user._id;
        college.reviewedAt = Date.now();
        await college.save();
        
        res.json(college);
    } catch (error) { 
        res.status(500).json({ message: 'Server error approving college' }); 
    }
});

// @desc    Reject a college
// @route   PATCH /api/admin/college/:id/reject
// @access  Private/Admin
router.patch('/college/:id/reject', protect, admin, async (req, res) => {
    try {
        const college = await College.findById(req.params.id);
        if(!college) return res.status(404).json({ message: 'College not found' });
        
        college.status = 'rejected';
        college.reviewedBy = req.user._id;
        college.reviewedAt = Date.now();
        await college.save();
        
        res.json(college);
    } catch (error) { 
        res.status(500).json({ message: 'Server error rejecting college' }); 
    }
});

// Course Management Routes
router.post('/courses', protect, admin, createCourse);
router.put('/courses/:id', protect, admin, updateCourse);
router.delete('/courses/:id', protect, admin, deleteCourse);
router.post('/courses/assign', protect, admin, assignCourse);

module.exports = router;
