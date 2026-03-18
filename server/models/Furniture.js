const mongoose = require('mongoose');

const furnitureSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        modelPath: {
            type: String, // Path to GLB or primitive identifier
            required: true,
        },
        category: {
            type: String,
            enum: ['chair', 'table', 'sofa', 'bed', 'storage', 'decor'],
            required: true,
        },
        defaultScale: {
            type: Number,
            default: 1,
        },
        dimensions: {
            width: Number,
            height: Number,
            depth: Number,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Furniture', furnitureSchema);
