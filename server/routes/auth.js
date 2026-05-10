const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);

// PIN management
router.post('/set-pin', authMiddleware, authController.setPin);
router.post('/verify-pin', authMiddleware, authController.verifyPin);

router.get('/profile', authMiddleware, authController.profile);

module.exports = router;
