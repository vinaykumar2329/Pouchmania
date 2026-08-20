import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productionAPI, workersAPI } from '../api';

const WorkerDashboard = () => {
  const { user } = useAuth();
  const [productions, setProductions] = useState([]);
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prodRes, workerRes] = await Promise.all([
        productionAPI.getAll(),
        workersAPI.getMyProfile()
      ]);
      const allProductions = prodRes.data.data || prodRes.data;
      const myProductions = allProductions.filter(p => p.workerId && p.workerId._id === workerRes.data._id);
      setProductions(myProductions);
      setWorker(workerRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalPouches = productions.reduce((sum, p) => sum + p.quantity, 0);
  const totalEarnings = productions.reduce((sum, p) => sum + p.labourCost, 0);

  if (loading) {
    return <div className="p-4 sm:p-6">Loading...</div>;
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-blue-800">Welcome, <span className="font-semibold">{user?.name}</span>! Here is your production summary.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Records</h3>
          <p className="text-xl sm:text-2xl font-bold">{productions.length}</p>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Pouches</h3>
          <p className="text-xl sm:text-2xl font-bold">{totalPouches.toLocaleString()}</p>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Earnings</h3>
          <p className="text-xl sm:text-2xl font-bold text-green-600">₹{totalEarnings.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h2 className="text-sm sm:text-base sm:text-lg font-bold">Recent Production</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Earnings</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {productions.slice(0, 10).map((p) => {
              const displayRate = p.labourRate || 0;
              const displayEarnings = p.quantity * displayRate;
              return (
                <tr key={p._id}>
                  <td className="px-6 py-4">{new Date(p.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">{p.productId?.name}</td>
                  <td className="px-6 py-4">{p.materialId?.name || '-'}</td>
                  <td className="px-6 py-4">{p.materialQuantity || '-'}</td>
                  <td className="px-6 py-4">{p.quantity}</td>
                  <td className="px-6 py-4">₹{displayRate}</td>
                  <td className="px-6 py-4 font-semibold">₹{displayEarnings.toLocaleString()}</td>
                </tr>
              );
            })}
            {productions.length === 0 && (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                  No production records yet. Go to Production to add entries.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
