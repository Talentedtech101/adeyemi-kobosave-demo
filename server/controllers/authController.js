// Set or update PIN
exports.setPin = async (req, res) => {
    try {
        const { pin } = req.body;
        if (!pin || pin.length < 4) {
            return res.status(400).json({ message: 'PIN must be at least 4 digits.' });
        }
        const hashedPin = await bcrypt.hash(pin, 10);
        await User.findByIdAndUpdate(req.userId, { pin: hashedPin });
        res.json({ message: 'PIN set successfully.' });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

// Verify PIN
exports.verifyPin = async (req, res) => {
    try {
        const { pin } = req.body;
        if (!pin) return res.status(400).json({ message: 'PIN required.' });
        const user = await User.findById(req.userId);
        if (!user || !user.pin) return res.status(400).json({ message: 'PIN not set.' });
        const isMatch = await bcrypt.compare(pin, user.pin);
        if (!isMatch) return res.status(400).json({ message: 'Invalid PIN.' });
        res.json({ message: 'PIN verified.' });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register a new user
exports.register = async (req, res) => {
    try {
        const { fullname, email, password } = req.body;
        if (!fullname || !email || !password) {
            return res.status(400).json({ message: 'All fields are required.' });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already in use.' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ fullname, email, password: hashedPassword });
        await user.save();
        res.status(201).json({ message: 'User registered successfully.' });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

// Login user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'All fields are required.' });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { fullname: user.fullname, email: user.email, walletBalance: user.walletBalance, totalSaved: user.totalSaved } });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

// Get user profile
exports.profile = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};
