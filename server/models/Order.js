const mongoose = require('mongoose');

const orderSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        items: [
            {
                name: String,
                price: Number,
                furnitureId: String,
            }
        ],
        total: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            default: 'Completed', // For coursework demo purposes, auto-complete
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Order', orderSchema);
