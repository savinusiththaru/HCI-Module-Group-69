const Design = require('../models/Design');
const Log = require('../models/Log');

// @desc    Get all designs (Admin) or user designs
// @route   GET /api/designs
// @access  Private
const getDesigns = async (req, res) => {
    try {
        let designs;
        if (req.user.role === 'admin') {
            designs = await Design.find().populate('user', 'name email');
        } else {
            designs = await Design.find({ user: req.user.id });
        }
        res.status(200).json(designs);
    } catch (err) {
        console.error('Get Designs Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Save/Create a design
// @route   POST /api/designs
// @access  Private
const saveDesign = async (req, res) => {
    try {
        const { name, roomSettings, furniture } = req.body;

        if (!name) {
            res.status(400).json({ message: 'Please add a name' });
            return;
        }

        const design = await Design.create({
            user: req.user.id,
            name,
            roomSettings,
            furniture,
        });

        res.status(201).json(design);
    } catch (err) {
        console.error('Save Design Error Status:', err.name);
        console.error('Save Design Error Details:', err.message);
        if (err.errors) {
            Object.keys(err.errors).forEach(key => {
                console.error(`Field ${key}: ${err.errors[key].message}`);
            });
        }
        res.status(500).json({ message: 'Server Error', details: err.message });
    }
};

// @desc    Delete a design
// @route   DELETE /api/designs/:id
// @access  Private
const deleteDesign = async (req, res) => {
    try {
        const design = await Design.findById(req.params.id);

        if (!design) {
            res.status(404).json({ message: 'Design not found' });
            return;
        }

        if (design.user.toString() !== req.user.id && req.user.role !== 'admin') {
            res.status(401).json({ message: 'User not authorized' });
            return;
        }

        await design.deleteOne();
        res.status(200).json({ id: req.params.id });
    } catch (err) {
        console.error('Delete Design Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

// HCI Logging
const saveLog = async (req, res) => {
    try {
        const { action, taskName, duration, actionCount, errorCount } = req.body;
        const log = await Log.create({
            user: req.user.id,
            action,
            taskName,
            duration,
            actionCount,
            errorCount,
        });
        res.status(201).json(log);
    } catch (err) {
        console.error('Save Log Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

const getLogs = async (req, res) => {
    try {
        const logs = await Log.find().populate('user', 'name');
        res.status(200).json(logs);
    } catch (err) {
        console.error('Get Logs Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getDesigns,
    saveDesign,
    deleteDesign,
    saveLog,
    getLogs,
};
