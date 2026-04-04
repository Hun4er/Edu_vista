const express = require('express');
const router = express.Router();
const { getCourses, getCourseColleges, createCourse, updateCourse, deleteCourse, assignCourse } = require('../controllers/courseController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getCourses);
router.get('/:id/colleges', getCourseColleges);

// Admin routes (mounted at /api/admin/courses in server.js)
// But wait, the user wants /admin/course (singular) for some and /courses (plural) for others.
// Actually, if I mount this at /api/courses, I can handle both or use two separate route files.

module.exports = router;
