const express = require('express');
const router = express.Router();
const codeController = require('../controllers/codeController');
const { isAuthenticated } = require('../middleware/auth');

// All routes require authentication
router.use(isAuthenticated);

// GET - Submit Code Page
router.get('/submit', codeController.getSubmit);

// POST - Analyze Code
router.post('/submit', codeController.postSubmit);

// GET - View Single Analysis Result
router.get('/analysis/:id', codeController.getAnalysis);

// GET - History Page
router.get('/history', codeController.getHistory);

module.exports = router;
