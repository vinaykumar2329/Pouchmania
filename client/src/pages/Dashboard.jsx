import { useState, useEffect } from 'react';
import { dashboardAPI, reportsAPI } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Select } from '../components/FormElements';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('thisMonth');

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (period === 'thisMonth') {
        const now = new Date();
        params.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        params.endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
      } else if (period === 'lastMonth') {
        const now = new Date();
        params.startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
        params.endDate = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];
      } else if (period === 'thisYear') {
        const now = new Date();
        params.startDate = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
        params.endDate = new Date(now.getFullYear(), 11, 31).toISOString().split('T')[0];
      }

      const [summaryRes, chartsRes] = await Promise.all([
        dashboardAPI.getSummary(params),
        dashboardAPI.getProductionChart(params)
      ]);
      setSummary(summaryRes.data);
      setCharts(chartsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!summary) {
    return <div className="p-4 sm:p-6">No data available</div>;
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-xl sm:text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-500">{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
        </div>
          <Select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            options={[
              { value: 'thisMonth', label: 'This Month' },
              { value: 'lastMonth', label: 'Last Month' },
              { value: 'thisYear', label: 'This Year' },
            ]}
          />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Production</h3>
          <p className="text-xl sm:text-2xl font-bold">{summary.totalProduction.toLocaleString()}</p>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Sold</h3>
          <p className="text-xl sm:text-2xl font-bold">{summary.totalSold.toLocaleString()}</p>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Current Stock</h3>
          <p className="text-xl sm:text-2xl font-bold">{summary.currentStock.toLocaleString()}</p>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Net Profit</h3>
          <p className={`text-xl sm:text-2xl font-bold ${summary.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>₹{summary.netProfit.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Revenue</h3>
          <p className="text-xl font-bold text-blue-600">₹{summary.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Profit Margin</h3>
          <p className="text-xl font-bold">
            {summary.totalRevenue > 0 ? ((summary.netProfit / summary.totalRevenue) * 100).toFixed(2) : 0}%
          </p>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h3 className="text-sm sm:text-base sm:text-lg font-bold mb-4">Daily Production</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={charts || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="pouches" fill="#2563EB" name="Pouches" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
