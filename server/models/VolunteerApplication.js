const mongoose = require('mongoose');

const volunteerApplicationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required'],
    },
    college: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'College',
        required: [true, 'College reference is required'],
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
    },
    details: {
        type: String,
        required: [true, 'Application details are required'],
        maxlength: [1000, 'Details cannot exceed 1000 characters'],
    },
    course: {
        type: String,
        required: true
    },
    year: {
        type: String,
        required: true
    },
    submittedAt: {
        type: Date,
        default: Date.now,
    },
    reviewedAt: {
        type: Date,
        default: null,
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
});

module.exports = mongoose.model('VolunteerApplication', volunteerApplicationSchema);
