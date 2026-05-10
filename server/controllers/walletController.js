const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Deposit funds
exports.deposit = async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Amount must be greater than zero.' });
        }
        const user = await User.findByIdAndUpdate(
            req.userId,
            { $inc: { walletBalance: amount } },
            { new: true }
        );
        const transaction = new Transaction({
            userId: req.userId,
            type: 'deposit',
            amount
        });
        await transaction.save();
        res.json({ message: 'Deposit successful.', walletBalance: user.walletBalance + amount });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

// Withdraw funds (with PIN)
exports.withdraw = async (req, res) => {
    try {
        const { amount, pin } = req.body;
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Amount must be greater than zero.' });
        }
        const user = await User.findById(req.userId);
        if (!user || user.walletBalance < amount) {
            return res.status(400).json({ message: 'Insufficient wallet balance.' });
        }
        if (!user.pin) {
            return res.status(400).json({ message: 'PIN not set. Please set your PIN first.' });
        }
        const bcrypt = require('bcryptjs');
        const isMatch = await bcrypt.compare(pin || '', user.pin);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid PIN.' });
        }
        user.walletBalance -= amount;
        await user.save();
        const transaction = new Transaction({
            userId: req.userId,
            type: 'withdrawal',
            amount
        });
        await transaction.save();
        res.json({ message: 'Withdrawal successful.', walletBalance: user.walletBalance });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};
