import { useState, useEffect } from 'react';
import { Tag } from 'lucide-react';
import { workersAPI, productsAPI, workerProductRateAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const Pricing = () => {
  const [workers, setWorkers] = useState([]);
  const [products, setProducts] = useState([]);
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ workerId: '', productId: '', rate: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [workersRes, productsRes, ratesRes] = await Promise.all([
        workersAPI.getAll(),
        productsAPI.getAll(),
        workerProductRateAPI.getAll()
      ]);
      setWorkers(workersRes.data);
      setProducts(productsRes.data);
      setRates(ratesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await workerProductRateAPI.update(editingId, { rate: parseFloat(form.rate) });
        setEditingId(null);
      } else {
        await workerProductRateAPI.create({ ...form, rate: parseFloat(form.rate) });
      }
      setForm({ workerId: '', productId: '', rate: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (rate) => {
    setEditingId(rate._id);
    setForm({ workerId: rate.workerId._id, productId: rate.productId._id, rate: rate.rate });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ workerId: '', productId: '', rate: '' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this rate?')) {
      await workerProductRateAPI.delete(id);
      if (editingId === id) {
        handleCancelEdit();
      }
      loadData();
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="bg-white rounded-none sm:rounded-lg sm:rounded-t-xl shadow-sm border-0 sm:border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
            <Tag className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">Add Custom Rate</h2>
            <p className="text-xs sm:text-sm text-gray-500">Set a custom rate for a worker-product combination</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <Select
              label="Worker"
              value={form.workerId}
              onChange={(e) => setForm({ ...form, workerId: e.target.value })}
              options={workers.map((w) => ({ value: w._id, label: w.name }))}
              required
            />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Product"
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              options={products.map((p) => ({ value: p._id, label: p.name }))}
              required
            />
          </div>
          <div className="md:col-span-3">
            <Input
              label="Rate (₹)"
              type="number"
              step="0.01"
              value={form.rate}
              onChange={(e) => setForm({ ...form, rate: e.target.value })}
              required
              icon={Tag}
              placeholder="0.00"
            />
          </div>
          <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-end gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {editingId ? 'Update Rate' : 'Add Rate'}
            </Button>
            {editingId && (
              <Button type="button" variant="cancel" onClick={handleCancelEdit}>Cancel</Button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b">
          <h2 className="text-sm sm:text-base sm:text-lg font-bold">Worker Product Rates</h2>
          <p className="text-xs sm:text-sm text-gray-500">Set custom rates for each worker-product combination. These rates override default product price and worker default rate.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Worker</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product Price</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Custom Rate</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rates.map((r) => (
                <tr key={r._id} className={editingId === r._id ? 'bg-blue-50' : ''}>
                  <td className="px-4 sm:px-6 py-4">{r.workerId?.name}</td>
                  <td className="px-4 sm:px-6 py-4">{r.productId?.name}</td>
                  <td className="px-4 sm:px-6 py-4">₹{r.productId?.sellingPrice || 0}</td>
                  <td className="px-4 sm:px-6 py-4 font-semibold">₹{r.rate}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <Button variant="link" onClick={() => handleEdit(r)}>Edit</Button>
                    <Button variant="delete" onClick={() => handleDelete(r._id)}>Delete</Button>
                  </td>
                </tr>
              ))}
              {rates.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No custom rates set. Add a rate above or go to Workers page to manage rates per worker.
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

export default Pricing;
