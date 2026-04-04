const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'College name is required'],
        trim: true,
        maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    fees: {
        type: Number,
        required: [true, 'Fees information is required'],
        min: [0, 'Fees cannot be negative'],
    },
    rating: {
        type: Number,
        default: 0,
        min: [0, 'Rating must be at least 0'],
        max: [5, 'Rating cannot exceed 5'],
    },
    courses: {
        type: [String],
        default: [],
    },
    stream: {
        type: String,
        default: '',
    },
    established: {
        type: Number,
        default: null,
    },
    ownership: {
        type: String,
        default: 'Private',
    },
    students: {
        type: String,
        default: '',
    },
    campusSize: {
        type: String,
        default: '',
    },
    accreditation: {
        type: String,
        default: '',
    },
    ranking: {
        type: String,
        default: '',
    },
    indiaRanking: {
        type: Number,
        default: null,
    },
    globalRanking: {
        type: Number,
        default: null,
    },
    placementRate: {
        type: String,
        default: '',
    },
    highestPackage: {
        type: String,
        default: '',
    },
    hostel: {
        type: String,
        enum: ['Yes', 'No', ''],
        default: '',
    },
    virtualTourLink: {
        type: String,
        default: '',
    },
    overview: {
        type: String,
        default: '',
    },
    highlights: {
        type: [String],
        default: [],
    },
    admissionProcess: {
        type: [String],
        default: [],
    },
    cutoffs: {
        type: [{
            category: { type: String, required: true },
            score: { type: String, required: true }
        }],
        default: [],
    },
    averagePackage: {
        type: String,
        default: '',
    },
    recruiters: {
        type: [String],
        default: [],
    },
    tourImages: {
        type: [String],
        default: [],
    },
    tourMedia: {
        type: [{
            url: { type: String, required: true },
            type: { type: String, enum: ['image', '360image', '360video'], default: 'image' },
            label: { type: String, default: '' },
        }],
        default: [],
    },
    image: {
        type: String,
        default: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'approved',
    },
    role: {
        type: String,
        enum: ['admin', 'volunteer', 'student'],
        default: 'admin',
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    reviewedAt: {
        type: Date,
        default: null,
    },
    submittedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Text index for search
collegeSchema.index({ name: 'text', location: 'text' });

module.exports = mongoose.model('College', collegeSchema);
