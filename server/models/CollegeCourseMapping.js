const mongoose = require('mongoose');

const collegeCourseMappingSchema = new mongoose.Schema({
    collegeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'College',
        required: true,
        index: true,
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MasterCourse',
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
    status: {
        type: String,
        enum: ['active', 'inactive', 'upcoming', 'discontinued'],
        default: 'active',
    },
    lastUpdated: {
        type: Date,
        default: Date.now,
    }
}, {
    timestamps: true
});

// Compound index on { collegeId, courseId } to prevent duplicate mappings
collegeCourseMappingSchema.index({ collegeId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('CollegeCourseMapping', collegeCourseMappingSchema);
