const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getSummary, getProductionChart, getSalesChart, getProfitChart } = require('../controllers/dashboardController');

router.use(authMiddleware);
router.get('/summary', getSummary);
router.get('/production', getProductionChart);
router.get('/sales', getSalesChart);
router.get('/profit', getProfitChart);

module.exports = router;
