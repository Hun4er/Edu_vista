const mongoose = require('mongoose');

const counsellingActivitySchema = new mongoose.Schema({
    requestId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CounsellingRequest',
        required: true,
    },
    actionType: {
        type: String,
        enum: ['created', 'assigned', 'contacted', 'status_changed', 'note_added'],
        required: true,
    },
    details: {
        type: String,
        default: '',
    },
    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('CounsellingActivity', counsellingActivitySchema);
