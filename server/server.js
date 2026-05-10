// Entry point for Kobo-Save backend
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.static('client'));


// Import routes
const authRoutes = require('./routes/auth');
const savingsRoutes = require('./routes/savings');
const transactionRoutes = require('./routes/transactions');

const adminRoutes = require('./routes/admin');
const passwordRoutes = require('./routes/password');
// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/savings', savingsRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/wallet', require('./routes/wallet'));
app.use('/api/admin', adminRoutes);
app.use('/api/password', passwordRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log('MongoDB connected');
}).catch((err) => {
    console.error('MongoDB connection error:', err);
});



// Catch-all for SPA routing and 404s (Express 5 compatible)
const path = require('path');
app.use((req, res) => {
    res.sendFile(path.resolve(__dirname, '../client/index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
