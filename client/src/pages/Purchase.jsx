import { useState, useEffect } from 'react';
import { materialsAPI } from '../api';
import { Input, Button } from '../components/FormElements';
import { Package, Tag, IndianRupee, Funnel } from 'lucide-react';

const Purchase = () => {
  const [purchases, setPurchases] = useState([]);
  const [filteredPurchases, setFilteredPurchases] = useState([]);
  const [form, setForm] = useState({ material: '', quantity: '', rate: '' });
  const [editingId, setEditingId] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('');

  const monthOptions = [];
  for (let year = 2024; year <= 2030; year++) {
    for (let month = 1; month <= 12; month++) {
      const value = `${year}-${String(month).padStart(2, '0')}`;
      const label = new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
      monthOptions.push({ value, label });
    }
  }

  useEffect(() => {
    loadPurchases();
  }, []);

  useEffect(() => {
    if (selectedMonth) {
      const [year, month] = selectedMonth.split('-');
      const filtered = purchases.filter(p => {
        const date = new Date(p.createdAt);
        return date.getFullYear() === parseInt(year) && (date.getMonth() + 1) === parseInt(month);
      });
      setFilteredPurchases(filtered);
    } else {
      setFilteredPurchases(purchases);
    }
  }, [selectedMonth, purchases]);

  const loadPurchases = async () => {
    try {
      const res = await materialsAPI.getPurchases();
      setPurchases(res.data);
      setFilteredPurchases(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.material || form.material.trim() === '') {
      alert('Please enter material name');
      return;
    }

    if (!form.quantity || form.quantity <= 0) {
      alert('Please enter valid quantity');
      return;
    }

    if (!form.rate || form.rate <= 0) {
      alert('Please enter valid rate');
      return;
    }

    try {
      if (editingId) {
        await materialsAPI.updatePurchase(editingId, form);
        setEditingId(null);
      } else {
        await materialsAPI.createPurchase(form);
      }
      setForm({ material: '', quantity: '', rate: '' });
      loadPurchases();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (purchase) => {
    setEditingId(purchase._id);
    setForm({
      material: purchase.materialId?.name || '',
      quantity: purchase.quantity,
      rate: purchase.rate
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ material: '', quantity: '', rate: '' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this purchase?')) {
      await materialsAPI.deletePurchase(id);
      if (editingId === id) {
        handleCancelEdit();
      }
      loadPurchases();
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="bg-white rounded-none sm:rounded-lg sm:rounded-t-xl shadow-sm border-0 sm:border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
            <Package className="text-blue-600" size={24} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">Add New Purchase</h2>
            <p className="text-xs sm:text-sm text-gray-500">Enter material details to add a new purchase record</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <Input
              label="Material"
              value={form.material}
              onChange={(e) => setForm({ ...form, material: e.target.value })}
              placeholder="Enter material name"
              required
              icon={Package}
            />
          </div>
          <div className="md:col-span-3">
            <Input
              label="Quantity"
              type="number"
              step="0.01"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) })}
              placeholder="Enter quantity"
              required
              icon={Tag}
            />
          </div>
          <div className="md:col-span-3">
            <Input
              label="Rate (₹)"
              type="number"
              step="0.01"
              value={form.rate}
              onChange={(e) => setForm({ ...form, rate: parseFloat(e.target.value) })}
              placeholder="Enter rate"
              required
              icon={IndianRupee}
            />
          </div>
          <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-end gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {editingId ? 'Update' : 'Add Purchase'}
            </Button>
            {editingId && (
              <Button type="button" variant="cancel" onClick={handleCancelEdit}>Cancel</Button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 sm:px-6 py-4 flex items-center justify-between border-b">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">Purchase Records</h2>
          <div className="relative">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="appearance-none bg-white border border-gray-300 text-gray-700 py-2 pl-4 pr-10 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Months</option>
              {monthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <Funnel className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Material</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPurchases.map((p) => (
                <tr key={p._id} className={editingId === p._id ? 'bg-blue-50' : ''}>
                  <td className="px-4 sm:px-6 py-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 sm:px-6 py-4">{p.materialId?.name}</td>
                  <td className="px-4 sm:px-6 py-4">{p.quantity} {p.materialId?.unit}</td>
                  <td className="px-4 sm:px-6 py-4">₹{p.rate}</td>
                  <td className="px-4 sm:px-6 py-4">₹{p.totalCost}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <Button variant="link" onClick={() => handleEdit(p)}>Edit</Button>
                    <Button variant="delete" onClick={() => handleDelete(p._id)}>Delete</Button>
                  </td>
                </tr>
              ))}
              {filteredPurchases.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                    No purchase records found.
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

export default Purchase;
