const Product = require('../models/productModel');
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs'); // ОБОВ'ЯЗКОВО: Імпорт бібліотеки шифрування

const SECRET_KEY = 'super_secret_jwt_key_lab4'; 

// ===================================================
// 1. АВТОРИЗАЦІЯ (Vue)
// ===================================================

// РЕЄСТРАЦІЯ (Vue)
exports.apiRegister = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`📝 Vue Register: ${email}`);

        if (!email || !password) {
            return res.status(400).json({ message: 'Введіть email та пароль' });
        }

        const candidate = await User.findOne({ email });
        if (candidate) {
            return res.status(400).json({ message: 'Такий email вже зайнятий' });
        }

        // 🔥 ВАЖЛИВО: Шифруємо пароль вручну (бо модель більше цього не робить)
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log(`🔒 Пароль зашифровано: ${hashedPassword}`);

        const newUser = new User({
            email: email,
            username: email.split('@')[0] + '_' + Date.now(), // Унікальний нік
            password: hashedPassword, // Зберігаємо ХЕШ
            role: 'user' 
        });

        await newUser.save();
        console.log('✅ Користувач Vue створений успішно');

        res.status(201).json({ message: 'Реєстрація успішна!' });
    } catch (err) {
        console.error("❌ Vue Register Error:", err);
        res.status(500).json({ error: 'Помилка сервера при реєстрації' });
    }
};

// ВХІД (Vue)
exports.apiLogin = async (req, res) => {
    const { email, password } = req.body;
    console.log(`🔑 Vue Login attempt: ${email}`);
    
    try {
        const user = await User.findOne({ email });
        
        if (!user) {
            console.log("❌ Користувача не знайдено");
            return res.status(401).json({ message: 'Користувача не знайдено' });
        }

        // 🔥 ВАЖЛИВО: Порівнюємо пароль із хешем у базі
        const isMatch = await bcrypt.compare(password, user.password);
        console.log(`🤔 Пароль підходить? ${isMatch}`);
        
        if (!isMatch) {
            return res.status(401).json({ message: 'Невірний пароль' });
        }
        
        // Генеруємо токен
        const token = jwt.sign(
            { userId: user._id, role: user.role }, 
            SECRET_KEY, 
            { expiresIn: '1h' }
        );
        
        res.json({ token });
    } catch (err) {
        console.error("Vue Login Error:", err);
        res.status(500).json({ error: err.message });
    }
};

// Перевірка токена (Middleware)
exports.verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Токен відсутній' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ message: 'Недійсний токен' });
        req.user = user;
        next();
    });
};

// ===================================================
// 2. ТОВАРИ (CRUD)
// ===================================================

exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().populate('author', 'username email');
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Товар не знайдено' });
        res.status(200).json(product);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createProduct = async (req, res) => {
    try {
        const { title, description, price } = req.body;
        
        if (!title || !price) return res.status(400).json({ message: 'Заповніть поля' });

        const newProduct = new Product({
            title,
            description,
            price,
            author: req.user.userId 
        });

        await newProduct.save();
        res.status(201).json(newProduct); 
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true } 
        );
        if (!updatedProduct) return res.status(404).json({ message: 'Не знайдено' });
        res.json(updatedProduct);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.status(204).send(); 
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};