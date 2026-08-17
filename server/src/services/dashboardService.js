const Production = require('../models/Production');
const Sale = require('../models/Sale');
const MaterialPurchase = require('../models/MaterialPurchase');
const Expense = require('../models/Expense');
const { getCurrentStock } = require('./stockService');

async function getDashboardSummary(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const productionMatch = { date: { $gte: start, $lte: end } };
  const salesMatch = { date: { $gte: start, $lte: end } };
  const purchaseMatch = { purchaseDate: { $gte: start, $lte: end } };
  const expenseMatch = { date: { $gte: start, $lte: end } };

  const [
    totalProduction,
    totalSold,
    totalMaterialCost,
    totalLabourCost,
    totalSales,
    totalExpenses
  ] = await Promise.all([
    Production.aggregate([{ $match: productionMatch }, { $group: { _id: null, total: { $sum: '$quantity' } } }]),
    Sale.aggregate([{ $match: salesMatch }, { $group: { _id: null, total: { $sum: '$quantity' } } }]),
    MaterialPurchase.aggregate([{ $match: purchaseMatch }, { $group: { _id: null, total: { $sum: '$totalCost' } } }]),
    Production.aggregate([{ $match: productionMatch }, { $group: { _id: null, total: { $sum: '$labourCost' } } }]),
    Sale.aggregate([{ $match: salesMatch }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    Expense.aggregate([{ $match: expenseMatch }, { $group: { _id: null, total: { $sum: '$amount' } } }])
  ]);

  const productionCount = totalProduction[0]?.total || 0;
  const soldCount = totalSold[0]?.total || 0;

  return {
    totalProduction: productionCount,
    totalSold: soldCount,
    currentStock: productionCount - soldCount,
    totalRevenue: totalSales[0]?.total || 0,
    materialCost: totalMaterialCost[0]?.total || 0,
    workerCost: totalLabourCost[0]?.total || 0,
    otherExpenses: totalExpenses[0]?.total || 0,
    netProfit: (totalSales[0]?.total || 0) - (totalMaterialCost[0]?.total || 0) - (totalLabourCost[0]?.total || 0) - (totalExpenses[0]?.total || 0)
  };
}

async function getDashboardCharts(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const productionByDay = await Production.aggregate([
    { $match: { date: { $gte: start, $lte: end } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, total: { $sum: '$quantity' } } },
    { $sort: { _id: 1 } }
  ]);

  const salesByDay = await Sale.aggregate([
    { $match: { date: { $gte: start, $lte: end } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, total: { $sum: '$totalAmount' } } },
    { $sort: { _id: 1 } }
  ]);

  const workerProduction = await Production.aggregate([
    { $match: { date: { $gte: start, $lte: end } } },
    { $group: { _id: '$workerId', totalPouches: { $sum: '$quantity' } } },
    { $lookup: { from: 'workers', localField: '_id', foreignField: '_id', as: 'worker' } },
    { $unwind: '$worker' }
  ]);

  const revenue = await Sale.aggregate([
    { $match: { date: { $gte: start, $lte: end } } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);

  const expenses = await Expense.aggregate([
    { $match: { date: { $gte: start, $lte: end } } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  return {
    productionByDay: productionByDay.map(p => ({ date: p._id, pouches: p.total })),
    salesByDay: salesByDay.map(s => ({ date: s._id, amount: s.total })),
    workerProduction: workerProduction.map(w => ({ name: w.worker.name, pouches: w.totalPouches })),
    revenueVsExpense: {
      revenue: revenue[0]?.total || 0,
      expense: expenses[0]?.total || 0
    }
  };
}

module.exports = {
  getDashboardSummary,
  getDashboardCharts
};
