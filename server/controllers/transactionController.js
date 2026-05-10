const Transaction = require('../models/Transaction');

// Get all transactions for user
exports.getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.userId }).sort({ createdAt: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
};
