const mongoose = require('mongoose');

const logSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        action: {
            type: String, // e.g., 'ADD_FURNITURE', 'SAVE_DESIGN', 'CHANGE_LAYOUT'
            required: true,
        },
        taskName: String,
        duration: Number, // In seconds
        actionCount: Number,
        errorCount: Number,
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Log', logSchema);
