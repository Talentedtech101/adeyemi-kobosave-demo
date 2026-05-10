const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullname: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    walletBalance: { type: Number, default: 0 },
    totalSaved: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    isAdmin: { type: Boolean, default: false },
    pin: { type: String }
});

module.exports = mongoose.model('User', userSchema);
