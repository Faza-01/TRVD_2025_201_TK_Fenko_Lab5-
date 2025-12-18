// controllers/userController.js
const User = require('../models/userModel');
const bcrypt = require('bcryptjs'); 

// ===================================================
// 1. MIDDLEWARE
// ===================================================

exports.requireLogin = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    res.redirect('/login');
};

exports.requireAdmin = async (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login');
    }
    try {
        const user = await User.findById(req.session.userId);
        if (user && user.role === 'admin') {
            req.user = user; 
            return next();
        }
        res.status(403).render('error', { 
            message: 'Доступ заборонено.',
            status: 403,
            isLoggedIn: !!req.session.userId 
        });
    } catch (err) {
        console.error("RequireAdmin Error:", err);
        res.status(500).render('error', { message: 'Помилка сервера', isLoggedIn: !!req.session.userId });
    }
};

// ===================================================
// 2. АВТЕНТИФІКАЦІЯ
// ===================================================

exports.getRegister = (req, res) => {
    if (req.session.userId) return res.redirect('/profile'); 
    res.render('register');
};

// POST /register (ВИПРАВЛЕНО: Додано шифрування)
exports.postRegister = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const userCount = await User.countDocuments();
        const role = userCount === 0 ? 'admin' : 'user';

        // 1. ШИФРУЄМО ПАРОЛЬ ВРУЧНУ
        const hashedPassword = await bcrypt.hash(password, 10);

        // 2. Створюємо користувача
        const newUser = new User({ 
            username, 
            email, 
            password: hashedPassword, // Зберігаємо хеш
            role 
        });
        
        await newUser.save();

        req.session.userId = newUser._id;
        req.session.userRole = newUser.role;

        res.redirect('/profile'); 
    } catch (err) {
        let errorMessage = 'Помилка реєстрації.';
        if (err.code === 11000) {
            errorMessage = 'Цей логін або email вже зайняті.';
        }
        console.error("Registration Error:", err);
        res.render('register', { error: errorMessage, username, email });
    }
};

exports.getLogin = (req, res) => {
    if (req.session.userId) return res.redirect('/profile');
    res.render('login');
};

// POST /login (ВИПРАВЛЕНО: Ручна перевірка пароля)
exports.postLogin = async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await User.findOne({ username });
        
        if (!user) {
            return res.render('login', { error: 'Невірний логін або пароль.' });
        }

        // ❌ БУЛО: const isMatch = await user.comparePassword(password);
        // ✅ СТАЛО: Перевіряємо напряму через bcrypt
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.render('login', { error: 'Невірний логін або пароль.' });
        }

        req.session.userId = user._id;
        req.session.userRole = user.role; 

        res.redirect('/profile');

    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).render('login', { error: 'Помилка сервера під час входу.' });
    }
};

exports.postLogout = (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).render('error', { message: 'Помилка виходу' });
        res.redirect('/');
    });
};

// ===================================================
// 3. ПРОФІЛЬ
// ===================================================

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.session.userId);
        if (!user) {
            req.session.destroy(() => res.redirect('/login'));
            return;
        }
        const data = {
            username: user.username,
            email: user.email,
            role: user.role,
            isAdmin: user.role === 'admin',
            hashedPasswordPlaceholder: user.password 
        };
        res.render('profile', { title: 'Мій Профіль', ...data });
    } catch (err) {
        res.status(500).render('error', { message: 'Помилка профілю.' });
    }
};

// ===================================================
// 4. CRUD
// ===================================================

exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').lean(); 
        const isAdmin = req.session.userRole === 'admin';
        const currentUserId = req.session.userId.toString();
        
        const processedUsers = users.map(user => ({
            ...user,
            isCurrent: user._id.toString() === currentUserId,
            isAdminRole: user.role === 'admin',
            isUserRole: user.role === 'user'
        }));

        res.render('users', { users: processedUsers, isAdmin });
    } catch (err) {
        res.status(500).render('error', { message: 'Помилка списку.' });
    }
};

// POST /users (ВИПРАВЛЕНО: Додано шифрування)
exports.createUser = async (req, res) => {
    const { username, email, password, role } = req.body;
    try {
        // Шифруємо перед створенням
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({ 
            username, 
            email, 
            password: hashedPassword, 
            role: role || 'user' 
        });
        
        await newUser.save();
        res.redirect('/users');
    } catch (err) {
        let errorMessage = 'Помилка створення.';
        if (err.code === 11000) errorMessage = 'Логін/email вже існують.';
        res.render('error', { message: errorMessage });
    }
};

exports.updateUser = async (req, res) => {
    const { id } = req.params;
    const { email, role, password } = req.body;
    
    if (req.session.userId && id === req.session.userId.toString() && role && role !== req.session.userRole) {
        return res.render('error', { message: 'Не можна змінити собі роль.', status: 403 });
    }

    try {
        const updateData = { email, role };
        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(password, salt);
        }
        await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
        res.redirect('/users');
    } catch (err) {
        res.render('error', { message: 'Помилка оновлення.' });
    }
};

exports.deleteUser = async (req, res) => {
    const { id } = req.params;
    if (id === req.session.userId.toString()) {
        return res.render('error', { message: 'Не можна видалити себе.', status: 403 });
    }
    try {
        await User.findByIdAndDelete(id);
        res.redirect('/users');
    } catch (err) {
        res.render('error', { message: 'Помилка видалення.' });
    }
};