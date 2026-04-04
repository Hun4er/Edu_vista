const express = require('express');
const router = express.Router();
const {
    createCounsellingRequest,
    getMyCounsellingRequests,
    getAllCounsellingRequests,
    updateCounsellingRequest,
} = require('../controllers/counsellingController');
const { protect, admin } = require('../middleware/authMiddleware');

// Student routes
router.post('/', protect, createCounsellingRequest);
router.get('/my', protect, getMyCounsellingRequests);

// Admin routes
router.get('/', protect, admin, getAllCounsellingRequests);
router.put('/:id', protect, admin, updateCounsellingRequest);

module.exports = router;
