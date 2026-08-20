import { useState, useEffect } from 'react';
import { PlayCircle } from 'lucide-react';
import { productionAPI, workersAPI, productsAPI, materialsAPI, workerProductRateAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const Production = () => {
  const [productions, setProductions] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [formMonth, setFormMonth] = useState(new Date().toISOString().slice(0, 7));
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], workerId: '', productId: '', materialId: '', quantity: '', labourRate: '' });

  const monthOptions = [];
  for (let year = 2024; year <= 2030; year++) {
    for (let month = 1; month <= 12; month++) {
      const value = `${year}-${String(month).padStart(2, '0')}`;
      const label = new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
      monthOptions.push({ value, label });
    }
  }

  useEffect(() => {
    loadProductions();
    loadWorkers();
    loadProducts();
    loadMaterials();
  }, [selectedMonth]);

  const loadProductions = async () => {
    try {
      const params = {};
      if (selectedMonth) {
        const [year, month] = selectedMonth.split('-');
        params.startDate = `${year}-${month}-01`;
        params.endDate = `${year}-${month}-${new Date(year, month, 0).getDate()}`;
      }
      const res = await productionAPI.getAll(params);
      setProductions(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadWorkers = async () => {
    try {
      const res = await workersAPI.getAll();
      setWorkers(res.data);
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

  const loadMaterials = async () => {
    try {
      const res = await materialsAPI.getAll();
      setMaterials(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleWorkerChange = async (workerId) => {
    const worker = workers.find(w => w._id === workerId);
    if (worker) {
      let rate = '';
      if (form.productId) {
        try {
          const res = await workerProductRateAPI.getAll({ workerId, productId: form.productId });
          if (res.data && res.data.length > 0) {
            rate = res.data[0].rate;
          }
        } catch (err) {
          console.error(err);
        }
      }
      setForm({ ...form, workerId, labourRate: rate });
    }
  };

  const handleProductChange = async (productId) => {
    let rate = '';
    if (form.workerId && productId) {
      try {
        const res = await workerProductRateAPI.getAll({ workerId: form.workerId, productId });
        if (res.data && res.data.length > 0) {
          rate = res.data[0].rate;
        }
      } catch (err) {
        console.error(err);
      }
    }
    setForm({ ...form, productId, labourRate: rate });
  };

  const handleMaterialChange = (materialId) => {
    setForm({ ...form, materialId });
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
        labourRate: parseFloat(form.labourRate)
      };
      if (editingId) {
        await productionAPI.update(editingId, data);
        setEditingId(null);
      } else {
        await productionAPI.create(data);
      }
      setForm({ date: new Date().toISOString().split('T')[0], workerId: '', productId: '', materialId: '', quantity: '', labourRate: '' });
      setFormMonth(new Date().toISOString().slice(0, 7));
      loadProductions();
      loadMaterials();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (production) => {
    setEditingId(production._id);
    setForm({
      date: new Date(production.date).toISOString().split('T')[0],
      workerId: production.workerId._id,
      productId: production.productId._id,
      materialId: production.materialId?._id || '',
      quantity: production.quantity,
      labourRate: production.labourRate
    });
    setFormMonth(new Date(production.date).toISOString().slice(0, 7));
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ date: new Date().toISOString().split('T')[0], workerId: '', productId: '', materialId: '', quantity: '', labourRate: '' });
    setFormMonth(new Date().toISOString().slice(0, 7));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this production record?')) {
      await productionAPI.delete(id);
      if (editingId === id) {
        handleCancelEdit();
      }
      loadProductions();
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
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
            <PlayCircle className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">Add New Production</h2>
            <p className="text-xs sm:text-sm text-gray-500">Enter production details to record a new entry</p>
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
            <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required icon={PlayCircle} />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Worker"
              value={form.workerId}
              onChange={(e) => handleWorkerChange(e.target.value)}
              options={workers.map((w) => ({ value: w._id, label: w.name }))}
              required
            />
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
            <Select
              label="Material Used"
              value={form.materialId}
              onChange={(e) => handleMaterialChange(e.target.value)}
              options={materials.map((m) => ({ value: m._id, label: m.name }))}
              placeholder="Select Material"
            />
          </div>
          <div className="md:col-span-3">
            <Input label="Quantity" type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) })} required icon={PlayCircle} placeholder="Enter quantity" />
          </div>
          <div className="md:col-span-3">
            <Input label="Labour Rate (₹)" type="number" step="0.01" value={form.labourRate} onChange={(e) => setForm({ ...form, labourRate: parseFloat(e.target.value) })} required icon={PlayCircle} placeholder="0.00" />
          </div>
          <div className="md:col-span-3 flex flex-col gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white mt-auto">
              {editingId ? 'Update Production' : 'Add Production'}
            </Button>
            {editingId && (
              <Button type="button" variant="cancel" onClick={handleCancelEdit}>Cancel</Button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Worker</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Earnings</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {productions.map((p) => {
                const displayRate = p.labourRate || 0;
                const displayEarnings = p.quantity * displayRate;
                return (
                  <tr key={p._id} className={editingId === p._id ? 'bg-blue-50' : ''}>
                    <td className="px-4 sm:px-6 py-4">{new Date(p.date).toLocaleDateString()}</td>
                    <td className="px-4 sm:px-6 py-4">{p.workerId?.name}</td>
                    <td className="px-4 sm:px-6 py-4">{p.productId?.name}</td>
                    <td className="px-4 sm:px-6 py-4">{p.quantity}</td>
                    <td className="px-4 sm:px-6 py-4">₹{displayRate}</td>
                    <td className="px-4 sm:px-6 py-4">₹{displayEarnings.toLocaleString()}</td>
                    <td className="px-4 sm:px-6 py-4">
                      <Button variant="link" onClick={() => handleEdit(p)}>Edit</Button>
                      <Button variant="delete" onClick={() => handleDelete(p._id)}>Delete</Button>
                    </td>
                  </tr>
                );
              })}
              {productions.length > 0 && (
                <tr className="bg-gray-50 font-bold">
                  <td className="px-4 sm:px-6 py-4 text-gray-700">Total</td>
                  <td className="px-4 sm:px-6 py-4"></td>
                  <td className="px-4 sm:px-6 py-4"></td>
                  <td className="px-4 sm:px-6 py-4">
                    {productions.reduce((sum, p) => sum + (parseFloat(p.quantity) || 0), 0)}
                  </td>
                  <td className="px-4 sm:px-6 py-4"></td>
                  <td className="px-4 sm:px-6 py-4 text-green-600 font-semibold">
                    ₹{productions.reduce((sum, p) => {
                      const displayRate = p.labourRate || 0;
                      return sum + ((parseFloat(p.quantity) || 0) * displayRate);
                    }, 0).toLocaleString()}
                  </td>
                  <td className="px-4 sm:px-6 py-4"></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Production;
