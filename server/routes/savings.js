const express = require('express');
const router = express.Router();
const savingsController = require('../controllers/savingsController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/create', authMiddleware, savingsController.createSavings);
router.get('/', authMiddleware, savingsController.getSavings);
router.patch('/:id', authMiddleware, savingsController.updateSavings);

module.exports = router;
