const express = require('express');
const router = express.Router();
const {
    createApplication,
    getMyApplications,
    getAllApplications,
    updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', protect, createApplication);
router.get('/my', protect, getMyApplications);
router.get('/', protect, admin, getAllApplications);
router.patch('/:id/status', protect, admin, updateApplicationStatus);

module.exports = router;
