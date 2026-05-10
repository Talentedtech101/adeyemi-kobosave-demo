const Savings = require('../models/Savings');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Create a new savings goal
exports.createSavings = async (req, res) => {
    try {
        const { title, targetAmount } = req.body;
        if (!title || !targetAmount) {
            return res.status(400).json({ message: 'All fields are required.' });
        }
        const savings = new Savings({
            userId: req.userId,
            title,
            targetAmount
        });
        await savings.save();
        res.status(201).json({ message: 'Savings goal created.', savings });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

// Get all savings goals for user (with completed status)
exports.getSavings = async (req, res) => {
    try {
        const savings = await Savings.find({ userId: req.userId });
        const withStatus = savings.map(goal => ({
            ...goal._doc,
            completed: goal.currentAmount >= goal.targetAmount
        }));
        res.json(withStatus);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};

// Update savings goal (add money, track progress)
exports.updateSavings = async (req, res) => {
    try {
        const { id } = req.params;
        const { amount } = req.body;
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Amount must be greater than zero.' });
        }
        const savings = await Savings.findOne({ _id: id, userId: req.userId });
        if (!savings) {
            return res.status(404).json({ message: 'Savings goal not found.' });
        }
        // Deduct from wallet if enough balance
        const user = await User.findById(req.userId);
        if (!user || user.walletBalance < amount) {
            return res.status(400).json({ message: 'Insufficient wallet balance.' });
        }
        user.walletBalance -= amount;
        user.totalSaved += amount;
        await user.save();
        savings.currentAmount += amount;
        await savings.save();
        // Log transaction
        const transaction = new Transaction({
            userId: req.userId,
            type: 'savings',
            amount
        });
        await transaction.save();
        // Mark as completed if goal reached
        let completed = false;
        if (savings.currentAmount >= savings.targetAmount) {
            completed = true;
        }
        res.json({ message: 'Savings updated.', savings, completed });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};
