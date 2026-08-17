const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getMonthly, getProfitLoss, getProfitByMonth, getWorkerReport, getSalesReport, getMaterialReport, getExpenseReport, exportMonthlyCSV } = require('../controllers/reportController');

router.use(authMiddleware);
router.get('/monthly', getMonthly);
router.get('/profit-loss', getProfitLoss);
router.get('/profit', getProfitByMonth);
router.get('/workers', getWorkerReport);
router.get('/sales', getSalesReport);
router.get('/materials', getMaterialReport);
router.get('/expenses', getExpenseReport);
router.get('/export/monthly-csv', exportMonthlyCSV);

module.exports = router;
