const mongoose = require('mongoose');

const counsellingNoteSchema = new mongoose.Schema({
    requestId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CounsellingRequest',
        required: true,
    },
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    noteText: {
        type: String,
        required: [true, 'Note text is required'],
        trim: true,
        maxlength: [2000, 'Note cannot exceed 2000 characters'],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('CounsellingNote', counsellingNoteSchema);
