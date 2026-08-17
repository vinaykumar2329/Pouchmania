import { useState, useEffect } from 'react';
import { reportsAPI } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts';
import { Select, Button } from '../components/FormElements';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const Reports = () => {
  const [report, setReport] = useState(null);
  const [profitData, setProfitData] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadReport();
    loadProfit();
  }, [month, year]);

  const loadReport = async () => {
    try {
      const res = await reportsAPI.getMonthly({ month, year });
      setReport(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadProfit = async () => {
    try {
      const res = await reportsAPI.getProfitByMonth({ year });
      setProfitData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const exportCSV = async () => {
    try {
      const res = await reportsAPI.exportMonthlyCSV({ month, year });
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `monthly-report-${month}-${year}.csv`;
      a.click();
    } catch (err) {
      console.error(err);
    }
  };

  if (!report) return <div className="p-6">Loading...</div>;

  const totalExpense = report.materialCost + report.labourCost + report.otherExpenses;

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl sm:text-xl sm:text-2xl font-bold">Monthly Report</h1>
        <div className="flex gap-4">
          <Select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            options={[1,2,3,4,5,6,7,8,9,10,11,12].map(m => ({ value: m, label: new Date(2024, m-1).toLocaleString('default', { month: 'long' }) }))}
          />
          <Select
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            options={[2024, 2025, 2026, 2027].map(y => ({ value: y, label: y.toString() }))}
          />
          <Button variant="success" onClick={exportCSV}>Export CSV</Button>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-lg shadow mb-6">
        <h2 className="text-xl font-bold mb-4">{new Date(year, month-1).toLocaleString('default', { month: 'long', year: 'numeric' })} Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Total Production</h3>
            <p className="text-xl font-bold">{report.totalProduction} Pouches</p>
          </div>
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Total Sold</h3>
            <p className="text-xl font-bold">{report.totalSold} Pouches</p>
          </div>
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Closing Stock</h3>
            <p className="text-xl font-bold">{report.closingStock} Pouches</p>
          </div>
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Net Profit</h3>
            <p className="text-xl font-bold text-green-600">₹{report.netProfit.toLocaleString()}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Revenue</h3>
            <p className="text-xl font-bold text-blue-600">₹{report.totalRevenue.toLocaleString()}</p>
          </div>
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Material Cost</h3>
            <p className="text-xl font-bold">₹{report.materialCost.toLocaleString()}</p>
          </div>
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Worker Cost</h3>
            <p className="text-xl font-bold">₹{report.labourCost.toLocaleString()}</p>
          </div>
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Other Expenses</h3>
            <p className="text-xl font-bold">₹{report.otherExpenses.toLocaleString()}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-2 gap-4 mt-4">
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Total Expenses</h3>
            <p className="text-xl font-bold text-red-600">₹{totalExpense.toLocaleString()}</p>
          </div>
          <div className="border rounded p-4">
            <h3 className="text-gray-500 text-sm">Profit Margin</h3>
            <p className="text-xl font-bold">{report.profitMargin}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-sm sm:text-base sm:text-lg font-bold mb-4">Worker Production</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={report.workerStats || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="pouches" fill="#8884d8" name="Pouches" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-sm sm:text-base sm:text-lg font-bold mb-4">Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={Object.entries(report.expenseBreakdown || {}).map(([name, value]) => ({ name, value }))}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {Object.keys(report.expenseBreakdown || {}).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-lg shadow mb-6">
        <h3 className="text-sm sm:text-base sm:text-lg font-bold mb-4">Monthly Profit Trend ({year})</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={profitData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
            <Bar dataKey="expense" fill="#82ca9d" name="Expense" />
            <Bar dataKey="profit" fill="#ffc658" name="Profit" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Reports;
