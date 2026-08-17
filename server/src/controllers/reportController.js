const { getMonthlyReport, getProfitLoss, getProfitByMonths, getWorkerReport, getSalesReport, getMaterialReport, getExpenseReport } = require('../services/reportService');

exports.getMonthly = async (req, res) => {
  try {
    const { month, year, productId } = req.query;
    const data = await getMonthlyReport(parseInt(month), parseInt(year), productId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProfitLoss = async (req, res) => {
  try {
    const { startDate, endDate, productId } = req.query;
    const data = await getProfitLoss(new Date(startDate), new Date(endDate), productId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProfitByMonth = async (req, res) => {
  try {
    const { year, productId } = req.query;
    const data = await getProfitByMonths(parseInt(year), productId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getWorkerReport = async (req, res) => {
  try {
    const { startDate, endDate, workerId } = req.query;
    const data = await getWorkerReport(new Date(startDate), new Date(endDate), workerId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, productId } = req.query;
    const data = await getSalesReport(new Date(startDate), new Date(endDate), productId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMaterialReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await getMaterialReport(new Date(startDate), new Date(endDate));
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getExpenseReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await getExpenseReport(new Date(startDate), new Date(endDate));
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.exportMonthlyCSV = async (req, res) => {
  try {
    const { month, year } = req.query;
    const report = await getMonthlyReport(parseInt(month), parseInt(year));

    let csv = 'Category,Amount\n';
    csv += `Production,${report.totalProduction}\n`;
    csv += `Sales,${report.totalSold}\n`;
    csv += `Closing Stock,${report.closingStock}\n`;
    csv += `Revenue,${report.totalRevenue}\n`;
    csv += `Material Cost,${report.materialCost}\n`;
    csv += `Worker Cost,${report.labourCost}\n`;
    csv += `Other Expenses,${report.otherExpenses}\n`;
    csv += `Total Expenses,${report.totalExpense}\n`;
    csv += `Net Profit,${report.netProfit}\n`;
    csv += `Profit Margin,${report.profitMargin}%\n`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="monthly-report-${month}-${year}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
