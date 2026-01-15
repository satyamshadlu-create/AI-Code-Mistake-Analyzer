const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { isAuthenticated } = require('../middleware/auth');

// All routes require authentication
router.use(isAuthenticated);

// GET - Dashboard
router.get('/', dashboardController.getDashboard);

// GET - Practice Recommendations
router.get('/practice', dashboardController.getPractice);

module.exports = router;
