const mongoose = require('mongoose');

const designSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        name: {
            type: String,
            required: [true, 'Please add a design name'],
        },
        roomSettings: {
            layoutType: { type: String, default: 'Standard' },
            wallColor: { type: String, default: '#ffffff' },
            dimensions: {
                width: { type: Number, default: 10 },
                depth: { type: Number, default: 10 },
            },
        },
        furniture: [
            {
                furnitureId: {
                    type: String,
                    required: true,
                },
                position: {
                    x: Number,
                    y: Number,
                    z: Number,
                },
                rotation: {
                    x: Number,
                    y: Number,
                    z: Number,
                },
                scale: {
                    type: Number,
                    default: 1,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Design', designSchema);
