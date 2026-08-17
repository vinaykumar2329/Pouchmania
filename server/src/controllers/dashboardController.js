const { getDashboardSummary, getDashboardCharts } = require('../services/dashboardService');

exports.getSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await getDashboardSummary(startDate, endDate);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProductionChart = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const charts = await getDashboardCharts(startDate, endDate);
    res.json(charts.productionByDay || []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSalesChart = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const charts = await getDashboardCharts(startDate, endDate);
    res.json(charts.salesByDay || []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProfitChart = async (req, res) => {
  try {
    const { year } = req.query;
    const { getProfitByMonths } = require('../services/reportService');
    const data = await getProfitByMonths(parseInt(year));
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
