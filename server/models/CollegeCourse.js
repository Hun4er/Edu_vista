const mongoose = require('mongoose');

const collegeCourseSchema = new mongoose.Schema({
    collegeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'College',
        required: true,
        index: true,
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true,
        index: true,
    },
    fees: {
        type: Number,
        required: [true, 'Fees information is required'],
        min: [0, 'Fees cannot be negative'],
    },
    seats: {
        type: Number,
        default: null,
    },
    eligibility: {
        type: String,
        default: '',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Compound index to ensure a college doesn't have the same course twice
collegeCourseSchema.index({ collegeId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('CollegeCourse', collegeCourseSchema);
