// server.js (ВИПРАВЛЕНА ВЕРСІЯ)

const express = require('express');
const mustacheExpress = require('mustache-express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');

// КОНТРОЛЕРИ
const userController = require('./controllers/userController');
const apiController = require('./controllers/apiController'); 

const app = express();
const port = 3000;
// Перевір, чи правильна назва бази даних (може бути lab4_db або lab3_db)
const MONGODB_URI = 'mongodb://localhost:27017/lab3_db'; 

// --- 1. ПІДКЛЮЧЕННЯ ДО MONGODB ---
mongoose.connect(MONGODB_URI)
.then(() => console.log('✅ Підключено до MongoDB успішно!'))
.catch(err => {
    console.error('❌ Помилка підключення до MongoDB:', err);
});

// --- 2. VIEW ENGINE ---
app.engine('mustache', mustacheExpress(__dirname + '/views', '.mustache')); 
app.set('view engine', 'mustache');
app.set('views', __dirname + '/views');

// --- 3. СЕСІЇ ---
app.use(session({
    secret: 'secret_key_lab3', 
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGODB_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 } 
}));

// --- 4. МІДЛВАРИ ---
app.use(express.json()); // Для JSON (Vue)
app.use(bodyParser.urlencoded({ extended: true })); // Для HTML форм
app.use(express.static('public')); 

app.use((req, res, next) => {
    res.locals.isAuthenticated = !!req.session.userId;
    res.locals.isAdmin = req.session.isAdmin || false; 
    next();
});

// ===================================================
// МАРШРУТИ САЙТУ (HTML / LAB 3 - Старі)
// ===================================================
app.get('/', (req, res) => { res.sendFile(__dirname + '/public/index.html'); });
app.get('/register', userController.getRegister);
app.post('/register', userController.postRegister);
app.get('/login', userController.getLogin);
app.post('/login', userController.postLogin);
app.post('/logout', userController.postLogout); 
app.get('/profile', userController.requireLogin, userController.getProfile); 
app.get('/users', userController.requireLogin, userController.getUsers); 
app.post('/users/add', userController.requireAdmin, userController.createUser); 
app.post('/users/update/:id', userController.requireAdmin, userController.updateUser); 
app.post('/users/delete/:id', userController.requireAdmin, userController.deleteUser); 

// ===================================================
// 🔌 МАРШРУТИ REST API (LAB 5 - ДЛЯ VUE)
// ===================================================

// 1. Логін (Виправив шлях з /api/auth/login на /api/login)
app.post('/api/login', apiController.apiLogin);

// 2. Реєстрація (ДОДАВ ЦЕЙ РЯДОК)
app.post('/api/register', apiController.apiRegister);

// 3. Товари
app.get('/api/products', apiController.getAllProducts);
app.get('/api/products/:id', apiController.getProductById);

app.post('/api/products', apiController.verifyToken, apiController.createProduct);
app.put('/api/products/:id', apiController.verifyToken, apiController.updateProduct);
app.delete('/api/products/:id', apiController.verifyToken, apiController.deleteProduct);

// Запуск
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});