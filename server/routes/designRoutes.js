const express = require('express');
const router = express.Router();
const {
    getDesigns,
    saveDesign,
    deleteDesign,
    saveLog,
    getLogs,
} = require('../controllers/designController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getDesigns)
    .post(protect, saveDesign);

router.route('/:id')
    .delete(protect, deleteDesign);

router.post('/logs', protect, saveLog);
router.get('/logs', protect, admin, getLogs);

module.exports = router;
