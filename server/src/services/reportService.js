const Production = require('../models/Production');
const Sale = require('../models/Sale');
const MaterialPurchase = require('../models/MaterialPurchase');
const Expense = require('../models/Expense');
const StockTransaction = require('../models/StockTransaction');
const Worker = require('../models/Worker');
const Product = require('../models/Product');

async function getMonthlyReport(month, year, productId) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const productionMatch = { date: { $gte: startDate, $lte: endDate } };
  const salesMatch = { date: { $gte: startDate, $lte: endDate } };
  const purchaseMatch = { purchaseDate: { $gte: startDate, $lte: endDate } };
  const expenseMatch = { date: { $gte: startDate, $lte: endDate } };
  const stockMatch = { date: { $gte: startDate, $lte: endDate } };

  if (productId) {
    productionMatch.productId = productId;
    salesMatch.productId = productId;
    stockMatch.productId = productId;
  }

  const [
    productions,
    sales,
    purchases,
    expenses,
    workerStats,
    salesByDay,
    stockByDay
  ] = await Promise.all([
    Production.find(productionMatch).populate('workerId', 'name').populate('productId', 'name'),
    Sale.find(salesMatch).populate('productId', 'name'),
    MaterialPurchase.find(purchaseMatch).populate('materialId', 'name unit'),
    Expense.find(expenseMatch),
    Production.aggregate([
      { $match: productionMatch },
      { $group: { _id: '$workerId', totalPouches: { $sum: '$quantity' }, totalLabour: { $sum: '$labourCost' } } },
      { $lookup: { from: 'workers', localField: '_id', foreignField: '_id', as: 'worker' } },
      { $unwind: '$worker' }
    ]),
    Sale.aggregate([
      { $match: salesMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          totalQty: { $sum: '$quantity' },
          totalAmount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]),
    StockTransaction.aggregate([
      { $match: stockMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          total: { $sum: '$quantity' }
        }
      },
      { $sort: { _id: 1 } }
    ])
  ]);

  const totalProduction = productions.reduce((sum, p) => sum + p.quantity, 0);
  const totalSold = sales.reduce((sum, s) => sum + s.quantity, 0);
  const materialCost = purchases.reduce((sum, p) => sum + p.totalCost, 0);
  const labourCost = productions.reduce((sum, p) => sum + p.labourCost, 0);
  const otherExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalExpense = materialCost + labourCost + otherExpenses;
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);
  const netProfit = totalRevenue - totalExpense;
  const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(2) : 0;

  return {
    totalProduction,
    totalSold,
    closingStock: totalProduction - totalSold,
    totalRevenue,
    materialCost,
    labourCost,
    otherExpenses,
    totalExpense,
    netProfit,
    profitMargin,
    workerStats: workerStats.map(w => ({
      workerId: w.worker._id,
      name: w.worker.name,
      pouches: w.totalPouches,
      labourCost: w.totalLabour
    })),
    salesByDay: salesByDay.map(s => ({ date: s._id, quantity: s.totalQty, amount: s.totalAmount })),
    stockByDay: stockByDay.map(s => ({ date: s._id, quantity: s.total })),
    expenseBreakdown: expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {})
  };
}

async function getProfitLoss(startDate, endDate, productId) {
  const productionMatch = { date: { $gte: startDate, $lte: endDate } };
  const salesMatch = { date: { $gte: startDate, $lte: endDate } };
  const purchaseMatch = { purchaseDate: { $gte: startDate, $lte: endDate } };
  const expenseMatch = { date: { $gte: startDate, $lte: endDate } };

  if (productId) {
    productionMatch.productId = productId;
    salesMatch.productId = productId;
  }

  const [revenue, materialCost, labourCost, otherExpenses] = await Promise.all([
    Sale.aggregate([{ $match: salesMatch }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    MaterialPurchase.aggregate([{ $match: purchaseMatch }, { $group: { _id: null, total: { $sum: '$totalCost' } } }]),
    Production.aggregate([{ $match: productionMatch }, { $group: { _id: null, total: { $sum: '$labourCost' } } }]),
    Expense.aggregate([{ $match: expenseMatch }, { $group: { _id: null, total: { $sum: '$amount' } } }])
  ]);

  const totalRevenue = revenue[0]?.total || 0;
  const totalMaterial = materialCost[0]?.total || 0;
  const totalLabour = labourCost[0]?.total || 0;
  const totalOther = otherExpenses[0]?.total || 0;
  const totalExpense = totalMaterial + totalLabour + totalOther;
  const netProfit = totalRevenue - totalExpense;
  const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(2) : 0;

  return {
    totalRevenue,
    materialCost: totalMaterial,
    workerCost: totalLabour,
    otherExpenses: totalOther,
    totalExpense,
    netProfit,
    profitMargin
  };
}

async function getProfitByMonths(year, productId) {
  const results = [];
  for (let month = 1; month <= 12; month++) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);
    const report = await getMonthlyReport(month, year, productId);
    results.push({
      month: startDate.toLocaleString('default', { month: 'short' }),
      revenue: report.totalRevenue,
      expense: report.totalExpense,
      profit: report.netProfit
    });
  }
  return results;
}

async function getWorkerReport(startDate, endDate, workerId) {
  const match = { date: { $gte: startDate, $lte: endDate } };
  if (workerId) match.workerId = workerId;

  return await Production.aggregate([
    { $match: match },
    { $group: { _id: '$workerId', totalPouches: { $sum: '$quantity' }, totalLabour: { $sum: '$labourCost' } } },
    { $lookup: { from: 'workers', localField: '_id', foreignField: '_id', as: 'worker' } },
    { $unwind: '$worker' }
  ]);
}

async function getSalesReport(startDate, endDate, productId) {
  const match = { date: { $gte: startDate, $lte: endDate } };
  if (productId) match.productId = productId;

  return await Sale.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        totalQty: { $sum: '$quantity' },
        totalAmount: { $sum: '$totalAmount' }
      }
    },
    { $sort: { _id: 1 } }
  ]);
}

async function getMaterialReport(startDate, endDate) {
  return await MaterialPurchase.aggregate([
    { $match: { purchaseDate: { $gte: startDate, $lte: endDate } } },
    {
      $group: {
        _id: '$materialId',
        totalQty: { $sum: '$quantity' },
        totalCost: { $sum: '$totalCost' }
      }
    },
    { $lookup: { from: 'materials', localField: '_id', foreignField: '_id', as: 'material' } },
    { $unwind: '$material' }
  ]);
}

async function getExpenseReport(startDate, endDate) {
  return await Expense.aggregate([
    { $match: { date: { $gte: startDate, $lte: endDate } } },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' }
      }
    }
  ]);
}

module.exports = {
  getMonthlyReport,
  getProfitLoss,
  getProfitByMonths,
  getWorkerReport,
  getSalesReport,
  getMaterialReport,
  getExpenseReport
};
