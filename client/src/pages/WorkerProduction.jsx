import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productionAPI, workersAPI, productsAPI, workerProductRateAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const WorkerProduction = () => {
  const { user } = useAuth();
  const [productions, setProductions] = useState([]);
  const [products, setProducts] = useState([]);
  const [worker, setWorker] = useState(null);
  const [mappedRate, setMappedRate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    productId: '',
    quantity: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [customRate, setCustomRate] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ productId: '', quantity: '', labourRate: '' });
  const [workerRates, setWorkerRates] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setError('');
      
      const workerRes = await workersAPI.getMyProfile();
      const productsRes = await productsAPI.getAll();
      const prodRes = await productionAPI.getAll();
      const ratesRes = await workerProductRateAPI.getAll({ workerId: workerRes.data._id });
      
      const ratesMap = {};
      if (ratesRes.data && Array.isArray(ratesRes.data)) {
        ratesRes.data.forEach(r => {
          if (r.productId && r.productId._id) {
            ratesMap[r.productId._id] = r.rate;
          }
        });
      }
      setWorkerRates(ratesMap);
      
      const allProductions = prodRes.data.data || prodRes.data;
      const myProductions = allProductions.filter(p => p.workerId && p.workerId._id === workerRes.data._id);
      setProductions(myProductions);
      setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
      setWorker(workerRes.data);
    } catch (err) {
      console.error('Load data error:', err);
      setError(err.response?.data?.message || 'Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    const productId = p.productId?._id || '';
    const hasMappedRate = workerRates[productId] !== undefined;
    setEditForm({
      productId: productId,
      quantity: p.quantity || '',
      labourRate: hasMappedRate ? workerRates[productId] : (p.labourRate || '')
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ productId: '', quantity: '', labourRate: '' });
  };

  const saveEdit = async (p) => {
    setSubmitting(true);
    setMessage('');
    try {
      const qtyValue = parseFloat(editForm.quantity);
      const productId = editForm.productId;
      const hasMappedRate = workerRates[productId] !== undefined;

      if (isNaN(qtyValue) || qtyValue <= 0) {
        setMessage('Please enter a valid quantity');
        setSubmitting(false);
        return;
      }

      const updateData = {
        productId: editForm.productId,
        quantity: qtyValue,
      };

      if (!hasMappedRate) {
        const rateValue = parseFloat(editForm.labourRate);
        if (isNaN(rateValue) || rateValue < 0) {
          setMessage('Please enter a valid rate');
          setSubmitting(false);
          return;
        }
        updateData.labourRate = rateValue;
      }

      await productionAPI.update(p._id, updateData);
      setEditingId(null);
      setEditForm({ productId: '', quantity: '', labourRate: '' });
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error updating production');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchMappedRate = async (productId) => {
    if (!productId || !worker?._id) {
      setMappedRate(null);
      setCustomRate('');
      return;
    }
    try {
      const res = await workerProductRateAPI.getAll({ workerId: worker._id, productId });
      if (res.data && res.data.length > 0) {
        setMappedRate(res.data[0].rate);
        setCustomRate('');
      } else {
        setMappedRate(null);
        setCustomRate('');
      }
    } catch (err) {
      console.error(err);
      setMappedRate(null);
      setCustomRate('');
    }
  };

  const selectedProduct = products.find(p => p._id === form.productId);
  const rate = mappedRate || (customRate ? parseFloat(customRate) : null);
  const quantity = parseFloat(form.quantity) || 0;
  const earnings = rate ? rate * quantity : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      let savedMappedRate = mappedRate;
      if (!mappedRate && customRate) {
        const rateValue = parseFloat(customRate);
        if (isNaN(rateValue) || rateValue < 0) {
          setMessage('Please enter a valid rate');
          setSubmitting(false);
          return;
        }
        try {
          await workerProductRateAPI.create({
            workerId: worker._id,
            productId: form.productId,
            rate: rateValue,
            createdBy: user._id
          });
          setMappedRate(rateValue);
          savedMappedRate = rateValue;
          setCustomRate('');
        } catch (err) {
          if (err.response?.status !== 400) {
            console.error('Failed to save rate:', err);
          }
        }
      }
      await productionAPI.create({
        productId: form.productId,
        quantity: parseFloat(form.quantity),
        workerId: worker._id,
        labourRate: savedMappedRate || 0
      });
      setMessage('Production entry added successfully!');
      setForm({ productId: '', quantity: '' });
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error adding production');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-4 sm:p-6">Loading...</div>;
  }

  return (
    <div className="p-4 sm:p-6">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded text-sm mb-4">
          {error}
        </div>
      )}

      <div className="mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select
              label="Product"
              value={form.productId}
              onChange={async (e) => {
                const productId = e.target.value;
                setForm({ ...form, productId });
                await fetchMappedRate(productId);
              }}
              options={products.map((p) => ({ value: p._id, label: p.name }))}
              required
            />
            {products.length === 0 && (
              <p className="text-xs text-red-500 mt-1 md:col-span-4">No products available. Contact admin.</p>
            )}
            <Input label="Quantity (Pouches)" type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) })} placeholder="Enter quantity" required />
            {mappedRate ? (
              <Input
                label="Your Rate (₹ per pouch)"
                type="text"
                value={`₹${mappedRate}`}
                disabled
              />
            ) : (
              <Input
                label="Your Rate (₹ per pouch)"
                type="number"
                step="0.01"
                min="0"
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                placeholder="Enter your rate"
              />
            )}
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 invisible">Action</label>
              <Button type="submit" className="w-full h-[38px] mt-1" disabled={submitting}>{submitting ? 'Saving...' : 'Add Production'}</Button>
            </div>

            {form.productId && form.quantity && rate && (
              <div className="md:col-span-4 bg-gray-50 p-3 rounded text-sm">
                <span className="font-medium">Estimated Earnings: </span>
                <span className="text-green-600 font-bold">₹{earnings.toLocaleString()}</span>
                <span className="text-gray-500"> ({quantity} × ₹{rate})</span>
              </div>
            )}

            {message && (
              <div className={`md:col-span-4 p-3 rounded text-sm ${message.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                {message}
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h2 className="text-sm sm:text-base sm:text-lg font-bold">My Production</h2>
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {productions.map((p) => {
              if (editingId === p._id) {
                const editRate = parseFloat(editForm.labourRate) || 0;
                const editQty = parseFloat(editForm.quantity) || 0;
                const editEarnings = editRate * editQty;
                return (
                  <tr key={p._id} className="bg-blue-50">
                    <td className="px-6 py-4">{new Date(p.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <Select
                        label=""
                        value={editForm.productId}
                        onChange={(e) => setEditForm({ ...editForm, productId: e.target.value })}
                        options={products.map((pr) => ({ value: pr._id, label: pr.name }))}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <Input label="" type="number" min="1" value={editForm.quantity} onChange={(e) => setEditForm({ ...editForm, quantity: parseFloat(e.target.value) })} />
                    </td>
                    <td className="px-6 py-4">
                      <Input label="" type="number" step="0.01" min="0" value={editForm.labourRate} onChange={(e) => setEditForm({ ...editForm, labourRate: e.target.value })} disabled={workerRates[editForm.productId] !== undefined} />
                    </td>
                    <td className="px-6 py-4 font-semibold">₹{editEarnings.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap space-x-1">
                      <Button type="button" variant="success" className="h-[32px] py-0 px-2 text-xs" onClick={() => saveEdit(p)} disabled={submitting}>{submitting ? 'Saving...' : 'Save'}</Button>
                      <Button type="button" variant="cancel" className="h-[32px] py-0 px-2 text-xs" onClick={cancelEdit}>Cancel</Button>
                    </td>
                  </tr>
                );
              }
              const displayRate = p.labourRate || 0;
              const displayEarnings = p.quantity * displayRate;
              return (
                <tr key={p._id}>
                  <td className="px-6 py-4">{new Date(p.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">{p.productId?.name}</td>
                  <td className="px-6 py-4">{p.quantity}</td>
                  <td className="px-6 py-4">₹{displayRate}</td>
                  <td className="px-6 py-4 font-semibold">₹{displayEarnings.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <Button variant="link" className="text-xs" onClick={() => startEdit(p)}>Edit</Button>
                  </td>
                </tr>
              );
            })}
            {productions.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                  No production records yet.
                </td>
              </tr>
            )}
            {productions.length > 0 && (
              <tr className="bg-gray-50 font-bold">
                <td className="px-6 py-4 text-gray-700">Total</td>
                <td className="px-6 py-4"></td>
                <td className="px-6 py-4">
                  {productions.reduce((sum, p) => sum + (parseFloat(p.quantity) || 0), 0)}
                </td>
                <td className="px-6 py-4"></td>
                <td className="px-6 py-4 text-green-600 font-semibold">
                  ₹{productions.reduce((sum, p) => {
                    const displayRate = p.labourRate || 0;
                    return sum + ((parseFloat(p.quantity) || 0) * displayRate);
                  }, 0).toLocaleString()}
                </td>
                <td className="px-6 py-4"></td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};

export default WorkerProduction;
