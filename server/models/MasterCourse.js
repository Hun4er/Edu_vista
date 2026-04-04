const mongoose = require('mongoose');

const masterCourseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Course name is required'],
        trim: true,
    },
    normalizedName: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    stream: {
        type: String,
        required: [true, 'Stream is required'],
        trim: true,
    },
    duration: {
        type: Number,
        required: [true, 'Course duration in years is required'],
    },
    description: {
        type: String,
        default: '',
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'discontinued'],
        default: 'active',
    }
}, {
    timestamps: true
});

// Helper static for normalization logic
masterCourseSchema.statics.normalize = function(name) {
    if (!name) return "";
    return name.toLowerCase().replace(/[^a-z0-9]/g, "");
};

// Auto-populate normalized name before validation
masterCourseSchema.pre('validate', function(next) {
    if (this.name) {
        this.normalizedName = this.constructor.normalize(this.name);
        if (!this.slug) {
            this.slug = this.name.toLowerCase().split(' ').join('-');
        }
    }
    next();
});

module.exports = mongoose.model('MasterCourse', masterCourseSchema);
