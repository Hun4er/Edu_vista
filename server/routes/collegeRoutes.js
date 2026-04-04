const express = require('express');
const router = express.Router();
const {
    getColleges,
    getMyColleges,
    getCollegeById,
    createCollege,
    updateCollege,
    deleteCollege,
    approveCollege,
    rejectCollege,
} = require('../controllers/collegeController');
const { protect, admin, adminOrVolunteer } = require('../middleware/authMiddleware');

router.route('/').get(getColleges).post(protect, adminOrVolunteer, createCollege);
router.route('/my').get(protect, adminOrVolunteer, getMyColleges);
router.route('/:id').get(getCollegeById).put(protect, adminOrVolunteer, updateCollege).delete(protect, adminOrVolunteer, deleteCollege);
router.put('/:id/approve', protect, admin, approveCollege);
router.put('/:id/reject', protect, admin, rejectCollege);

module.exports = router;
