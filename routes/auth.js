const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isNotAuthenticated } = require('../middleware/auth');

// GET - Register Page
router.get('/register', isNotAuthenticated, authController.getRegister);

// POST - Register
router.post('/register', isNotAuthenticated, authController.postRegister);

// GET - Login Page
router.get('/login', isNotAuthenticated, authController.getLogin);

// POST - Login
router.post('/login', isNotAuthenticated, authController.postLogin);

// GET - Logout
router.get('/logout', authController.logout);

module.exports = router;
