import { useState, useEffect } from 'react';
import { Package } from 'lucide-react';
import { productsAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', unit: 'Pieces', sellingPrice: 0 });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await productsAPI.getAll();
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await productsAPI.update(editingId, form);
        setEditingId(null);
      } else {
        await productsAPI.create(form);
      }
      setForm({ name: '', unit: 'Pieces', sellingPrice: 0 });
      loadProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({ name: product.name, unit: product.unit, sellingPrice: product.sellingPrice });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', unit: 'Pieces', sellingPrice: 0 });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this product?')) {
      await productsAPI.delete(id);
      if (editingId === id) {
        setEditingId(null);
        setForm({ name: '', unit: 'Pieces', sellingPrice: 0 });
      }
      loadProducts();
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="bg-white rounded-none sm:rounded-lg sm:rounded-t-xl shadow-sm border-0 sm:border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
            <Package className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">Add New Product</h2>
            <p className="text-xs sm:text-sm text-gray-500">Enter product details to add a new item to your catalog</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <Input label="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required icon={Package} placeholder="Enter product name" />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              options={[
                { value: 'Pieces', label: 'Pieces' },
                { value: 'Kg', label: 'Kg' },
                { value: 'Roll', label: 'Roll' },
              ]}
            />
          </div>
          <div className="md:col-span-3">
            <Input label="Selling Price (₹)" type="number" step="0.01" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: parseFloat(e.target.value) })} required icon={Package} placeholder="0.00" />
          </div>
          <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-end gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {editingId ? 'Update Product' : 'Add Product'}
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
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Selling Price</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((p) => (
                <tr key={p._id} className={editingId === p._id ? 'bg-blue-50' : ''}>
                  <td className="px-4 sm:px-6 py-4">{p.name}</td>
                  <td className="px-4 sm:px-6 py-4">{p.unit}</td>
                  <td className="px-4 sm:px-6 py-4">₹{p.sellingPrice}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <Button variant="link" onClick={() => handleEdit(p)}>Edit</Button>
                    <Button variant="delete" onClick={() => handleDelete(p._id)}>Delete</Button>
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

export default Products;
