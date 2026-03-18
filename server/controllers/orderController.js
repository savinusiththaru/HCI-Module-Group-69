const Order = require('../models/Order');

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate('user', 'name email');
        res.status(200).json(orders);
    } catch (err) {
        console.error('Get Orders Error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
    try {
        const { items, total } = req.body;

        if (!items || items.length === 0) {
            res.status(400).json({ message: 'No items in order' });
            return;
        }

        const order = await Order.create({
            user: req.user.id,
            items,
            total,
        });

        res.status(201).json(order);
    } catch (err) {
        console.error('Create Order Error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getOrders,
    createOrder,
};
