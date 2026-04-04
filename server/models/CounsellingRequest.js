const mongoose = require('mongoose');

const counsellingRequestSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Student reference is required'],
    },
    college: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'College',
        required: [true, 'College reference is required'],
    },
    course: {
        type: String,
        required: [true, 'Preferred course is required'],
        trim: true,
    },
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
    },
    // Education Details
    tenthPercent: {
        type: Number,
        required: [true, '10th percentage is required'],
        min: 0,
        max: 100,
    },
    twelfthPercent: {
        type: Number,
        required: [true, '12th percentage is required'],
        min: 0,
        max: 100,
    },
    twelfthStream: {
        type: String,
        required: [true, '12th stream is required'],
        enum: ['Science', 'Commerce', 'Arts/Humanities', 'Other'],
    },
    entranceExam: {
        type: String,
        trim: true,
        default: '',
    },
    entranceScore: {
        type: String,
        trim: true,
        default: '',
    },
    // Student Profile (New)
    qualification: {
        type: String,
        enum: ['10th Pass', '12th Pass', 'Undergraduate', 'Graduate', 'Postgraduate', 'Other'],
        default: '12th Pass',
    },
    marks: {
        type: String,
        default: '',
    },
    preferredStream: {
        type: String,
        default: '',
    },
    budgetRange: {
        type: String,
        enum: ['Below 1 Lakh', '1-3 Lakhs', '3-5 Lakhs', '5-10 Lakhs', 'Above 10 Lakhs'],
        default: '1-3 Lakhs',
    },
    preferredLocation: {
        type: String,
        default: '',
    },
    admissionYear: {
        type: Number,
        default: new Date().getFullYear(),
    },
    // Lead Management (New)
    urgency: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
    },
    preferredContactMode: {
        type: String,
        enum: ['call', 'whatsapp', 'chat'],
        default: 'call',
    },
    preferredContactTime: {
        type: String,
        default: 'Anytime',
    },
    // Assignment (New)
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    assignedRole: {
        type: String,
        enum: ['admin', 'counselor', 'volunteer', ''],
        default: '',
    },
    status: {
        type: String,
        enum: ['new', 'assigned', 'contacted', 'interested', 'not_interested', 'converted', 'closed'],
        default: 'new',
    },
    adminNotes: {
        type: String,
        default: '',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('CounsellingRequest', counsellingRequestSchema);
