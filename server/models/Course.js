const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Course name is required'],
        trim: true,
        unique: true,
    },
    stream: {
        type: String,
        required: [true, 'Stream is required'],
        trim: true,
    },
    duration: {
        type: String,
        required: [true, 'Course duration is required'],
    },
    description: {
        type: String,
        default: '',
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Course', courseSchema);
