import { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { salesAPI, productsAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [formMonth, setFormMonth] = useState(new Date().toISOString().slice(0, 7));
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], customerName: '', productId: '', quantity: '', sellingRate: '', paymentStatus: 'PAID' });

  const monthOptions = [];
  for (let year = 2024; year <= 2030; year++) {
    for (let month = 1; month <= 12; month++) {
      const value = `${year}-${String(month).padStart(2, '0')}`;
      const label = new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
      monthOptions.push({ value, label });
    }
  }

  useEffect(() => {
    loadSales();
    loadProducts();
  }, [selectedMonth]);

  const loadSales = async () => {
    try {
      const params = {};
      if (selectedMonth) {
        const [year, month] = selectedMonth.split('-');
        params.startDate = `${year}-${month}-01`;
        params.endDate = `${year}-${month}-${new Date(year, month, 0).getDate()}`;
      }
      const res = await salesAPI.getAll(params);
      setSales(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadProducts = async () => {
    try {
      const res = await productsAPI.getAll();
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProductChange = (productId) => {
    const product = products.find(p => p._id === productId);
    if (product) {
      setForm({ ...form, productId, sellingRate: product.sellingPrice });
    }
  };

  const handleFormMonthChange = (value) => {
    setFormMonth(value);
    if (value) {
      const [year, month] = value.split('-');
      const firstDay = `${year}-${month}-01`;
      setForm({ ...form, date: firstDay });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...form,
        quantity: parseFloat(form.quantity),
        sellingRate: parseFloat(form.sellingRate)
      };
      if (editingId) {
        await salesAPI.update(editingId, data);
        setEditingId(null);
      } else {
        await salesAPI.create(data);
      }
      setForm({ date: new Date().toISOString().split('T')[0], customerName: '', productId: '', quantity: '', sellingRate: '', paymentStatus: 'PAID' });
      setFormMonth(new Date().toISOString().slice(0, 7));
      loadSales();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (sale) => {
    setEditingId(sale._id);
    setForm({
      date: new Date(sale.date).toISOString().split('T')[0],
      customerName: sale.customerName,
      productId: sale.productId._id,
      quantity: sale.quantity,
      sellingRate: sale.sellingRate,
      paymentStatus: sale.paymentStatus
    });
    setFormMonth(new Date(sale.date).toISOString().slice(0, 7));
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ date: new Date().toISOString().split('T')[0], customerName: '', productId: '', quantity: '', sellingRate: '', paymentStatus: 'PAID' });
    setFormMonth(new Date().toISOString().slice(0, 7));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this sale?')) {
      await salesAPI.delete(id);
      if (editingId === id) {
        handleCancelEdit();
      }
      loadSales();
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl sm:text-xl sm:text-2xl font-bold">Sales</h1>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="border border-gray-300 rounded-md h-[38px] px-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Months</option>
          {monthOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-none sm:rounded-lg sm:rounded-t-xl shadow-sm border-0 sm:border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
            <ShoppingCart className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">New Sale</h2>
            <p className="text-xs sm:text-sm text-gray-500">Enter sale details to record a new transaction</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <Select
              label="Month"
              value={formMonth}
              onChange={(e) => handleFormMonthChange(e.target.value)}
              options={monthOptions}
              required
            />
          </div>
          <div className="md:col-span-3">
            <Input label="Sale Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required icon={ShoppingCart} />
          </div>
          <div className="md:col-span-3">
            <Input label="Customer Name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required icon={ShoppingCart} placeholder="Enter customer name" />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Product"
              value={form.productId}
              onChange={(e) => handleProductChange(e.target.value)}
              options={products.map((p) => ({ value: p._id, label: p.name }))}
              required
            />
          </div>
          <div className="md:col-span-3">
            <Input label="Quantity" type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) })} required icon={ShoppingCart} placeholder="Enter quantity" />
          </div>
          <div className="md:col-span-3">
            <Input label="Selling Rate (₹)" type="number" step="0.01" value={form.sellingRate} onChange={(e) => setForm({ ...form, sellingRate: parseFloat(e.target.value) })} required icon={ShoppingCart} placeholder="0.00" />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Payment Status"
              value={form.paymentStatus}
              onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}
              options={[
                { value: 'PAID', label: 'Paid' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'PARTIAL', label: 'Partial' },
              ]}
            />
          </div>
          <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-end gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {editingId ? 'Update Sale' : 'New Sale'}
            </Button>
            {editingId && (
              <Button type="button" variant="cancel" onClick={handleCancelEdit}>Cancel</Button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sales.map((s) => (
                <tr key={s._id} className={editingId === s._id ? 'bg-blue-50' : ''}>
                  <td className="px-4 sm:px-6 py-4">{new Date(s.date).toLocaleDateString()}</td>
                  <td className="px-4 sm:px-6 py-4">{s.customerName}</td>
                  <td className="px-4 sm:px-6 py-4">{s.productId?.name}</td>
                  <td className="px-4 sm:px-6 py-4">{s.quantity}</td>
                  <td className="px-4 sm:px-6 py-4">₹{s.sellingRate}</td>
                  <td className="px-4 sm:px-6 py-4">₹{s.totalAmount}</td>
                  <td className="px-4 sm:px-6 py-4">{s.paymentStatus}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <Button variant="link" onClick={() => handleEdit(s)}>Edit</Button>
                    <Button variant="delete" onClick={() => handleDelete(s._id)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sales;
