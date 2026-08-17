import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productionAPI, workersAPI, productsAPI, materialsAPI, workerProductRateAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const WorkerProduction = () => {
  const { user } = useAuth();
  const [productions, setProductions] = useState([]);
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [worker, setWorker] = useState(null);
  const [mappedRate, setMappedRate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    productId: '',
    materialId: '',
    materialQuantity: '',
    quantity: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setError('');
      
      const workerRes = await workersAPI.getMyProfile();
      const productsRes = await productsAPI.getAll();
      const materialsRes = await materialsAPI.getAll();
      const prodRes = await productionAPI.getAll();
      
      const allProductions = prodRes.data.data || prodRes.data;
      const myProductions = allProductions.filter(p => p.workerId && p.workerId._id === workerRes.data._id);
      setProductions(myProductions);
      setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
      setMaterials(Array.isArray(materialsRes.data) ? materialsRes.data : []);
      setWorker(workerRes.data);
    } catch (err) {
      console.error('Load data error:', err);
      setError(err.response?.data?.message || 'Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMappedRate = async (productId) => {
    if (!productId || !worker?._id) {
      setMappedRate(null);
      return;
    }
    try {
      const res = await workerProductRateAPI.getAll({ workerId: worker._id, productId });
      if (res.data && res.data.length > 0) {
        setMappedRate(res.data[0].rate);
      } else {
        setMappedRate(null);
      }
    } catch (err) {
      console.error(err);
      setMappedRate(null);
    }
  };

  const selectedProduct = products.find(p => p._id === form.productId);
  const rate = mappedRate || (selectedProduct ? (selectedProduct.sellingPrice || 0) : 0);
  const quantity = parseFloat(form.quantity) || 0;
  const earnings = rate * quantity;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      await productionAPI.create({
        ...form,
        quantity: parseFloat(form.quantity),
        workerId: worker._id,
        materialId: form.materialId || undefined,
        materialQuantity: parseFloat(form.materialQuantity) || 0,
        labourRate: rate
      });
      setMessage('Production entry added successfully!');
      setForm({ date: new Date().toISOString().split('T')[0], productId: '', materialId: '', materialQuantity: '', quantity: '' });
      setShowForm(false);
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
        {!showForm ? (
          <Button onClick={() => setShowForm(true)}>Add Production</Button>
        ) : (
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              <Select
                label="Product"
                value={form.productId}
                onChange={async (e) => {
                  const productId = e.target.value;
                  setForm({ ...form, productId });
                  await fetchMappedRate(productId);
                }}
                options={products.map((p) => ({ value: p._id, label: `${p.name} ${p.sellingPrice ? `(₹${p.sellingPrice})` : ''}` }))}
                required
              />
              {products.length === 0 && (
                <p className="text-xs text-red-500 mt-1 md:col-span-4">No products available. Contact admin.</p>
              )}
              <Select
                label="Material Used"
                value={form.materialId}
                onChange={(e) => setForm({ ...form, materialId: e.target.value })}
                options={materials.map((m) => ({ value: m._id, label: `${m.name} (Stock: ${m.currentQuantity} ${m.unit})` }))}
                placeholder="Select Material (Optional)"
              />
              <Input label="Material Qty Used" type="number" step="0.01" value={form.materialQuantity} onChange={(e) => setForm({ ...form, materialQuantity: parseFloat(e.target.value) })} placeholder="e.g. 2" />
              <Input label="Quantity (Pouches)" type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) })} placeholder="Enter quantity" required />
              <Input
                label="Your Rate (₹ per pouch)"
                type="text"
                value={mappedRate ? `₹${mappedRate} (custom)` : (selectedProduct ? `₹${selectedProduct.sellingPrice}` : '₹0')}
                disabled
              />

              {form.productId && form.quantity && (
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

              <div className="md:col-span-4 flex space-x-2 mt-6">
                <Button type="submit" className="h-[36px] py-0 leading-none" disabled={submitting}>{submitting ? 'Saving...' : 'Add Production'}</Button>
                <Button variant="cancel" className="h-[36px] py-0 leading-none" onClick={() => { setShowForm(false); setMessage(''); }}>Cancel</Button>
              </div>
            </form>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="text-sm sm:text-base sm:text-lg font-bold">My Production</h2>
        </div>
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Material</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Material Qty</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Earnings</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {productions.map((p) => {
              const displayRate = p.productId?.sellingPrice || p.labourRate || 0;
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
                  No production records yet. Click "Add Production" to create your first entry.
                </td>
              </tr>
            )}
            {productions.length > 0 && (
              <tr className="bg-gray-50 font-bold">
                <td colSpan="5" className="px-6 py-4 text-right text-gray-700">Total</td>
                <td className="px-6 py-4"></td>
                <td className="px-6 py-4">
                  ₹{productions.reduce((sum, p) => {
                    const displayRate = p.productId?.sellingPrice || p.labourRate || 0;
                    return sum + (p.quantity * displayRate);
                  }, 0).toLocaleString()}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WorkerProduction;
