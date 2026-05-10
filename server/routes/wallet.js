const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/deposit', authMiddleware, walletController.deposit);
router.post('/withdraw', authMiddleware, walletController.withdraw);

module.exports = router;
