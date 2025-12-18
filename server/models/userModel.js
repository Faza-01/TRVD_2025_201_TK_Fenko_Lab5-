const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs'); // Тут він більше не потрібен

const userSchema = new mongoose.Schema({
    username: { 
        type: String,
        required: true,
        unique: true, 
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true, 
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'], 
        default: 'user'
    }
}, {
    timestamps: true 
});

// ❌ Я ВИДАЛИВ БЛОК userSchema.pre('save')... ВОНО ЛАМАЛО ПАРОЛІ ❌

const User = mongoose.model('User', userSchema);
module.exports = User;