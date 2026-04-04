const express = require('express');
const router = express.Router();
const { getUsers, deleteUser, getDashboardStats, getVolunteersByCollege, getAllVolunteers, rateVolunteer } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', protect, admin, getUsers);
router.get('/stats', protect, admin, getDashboardStats);
router.get('/volunteers', protect, getAllVolunteers);
router.get('/volunteers/:collegeId', getVolunteersByCollege);
router.post('/volunteers/:id/rate', protect, rateVolunteer);
router.delete('/:id', protect, admin, deleteUser);

module.exports = router;
