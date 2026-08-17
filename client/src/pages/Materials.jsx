import { useState, useEffect } from 'react';
import { Boxes, ShoppingCart } from 'lucide-react';
import { materialsAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const Materials = () => {
  const [materials, setMaterials] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [editingMaterialId, setEditingMaterialId] = useState(null);
  const [editingPurchaseId, setEditingPurchaseId] = useState(null);
  const [materialForm, setMaterialForm] = useState({ name: '', unit: 'Kg', minimumStock: 10, defaultRate: 0, currentQuantity: 0 });
  const [purchaseForm, setPurchaseForm] = useState({ materialId: '', quantity: '', rate: '', supplier: '', invoiceNumber: '', notes: '' });

  useEffect(() => {
    loadMaterials();
    loadPurchases();
  }, []);

  const loadMaterials = async () => {
    try {
      const res = await materialsAPI.getAll();
      setMaterials(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadPurchases = async () => {
    try {
      const res = await materialsAPI.getPurchases();
      setPurchases(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMaterialSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMaterialId) {
        await materialsAPI.update(editingMaterialId, materialForm);
        setEditingMaterialId(null);
      } else {
        await materialsAPI.create(materialForm);
      }
      setMaterialForm({ name: '', unit: 'Kg', minimumStock: 10, defaultRate: 0, currentQuantity: 0 });
      loadMaterials();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handlePurchaseSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPurchaseId) {
        await materialsAPI.updatePurchase(editingPurchaseId, purchaseForm);
        setEditingPurchaseId(null);
      } else {
        await materialsAPI.createPurchase(purchaseForm);
      }
      setPurchaseForm({ materialId: '', quantity: '', rate: '', supplier: '', invoiceNumber: '', notes: '' });
      loadMaterials();
      loadPurchases();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleEditMaterial = (material) => {
    setEditingMaterialId(material._id);
    setMaterialForm({ name: material.name, unit: material.unit, minimumStock: material.minimumStock, defaultRate: material.defaultRate, currentQuantity: material.currentQuantity });
  };

  const handleEditPurchase = (purchase) => {
    setEditingPurchaseId(purchase._id);
    setPurchaseForm({
      materialId: purchase.materialId._id,
      quantity: purchase.quantity,
      rate: purchase.rate,
      supplier: purchase.supplier || '',
      invoiceNumber: purchase.invoiceNumber || '',
      notes: purchase.notes || ''
    });
  };

  const handleDeletePurchase = async (id) => {
    if (window.confirm('Delete this purchase?')) {
      await materialsAPI.deletePurchase(id);
      if (editingPurchaseId === id) {
        setEditingPurchaseId(null);
        setPurchaseForm({ materialId: '', quantity: '', rate: '', supplier: '', invoiceNumber: '', notes: '' });
      }
      loadMaterials();
      loadPurchases();
    }
  };

  const getStockStatus = (material) => {
    if (material.currentQuantity === 0) return { text: 'Out of Stock', color: 'text-red-600' };
    if (material.currentQuantity <= material.minimumStock) return { text: 'Low Stock', color: 'text-yellow-600' };
    return { text: 'In Stock', color: 'text-green-600' };
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="bg-white rounded-none sm:rounded-lg sm:rounded-t-xl shadow-sm border-0 sm:border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
            <Boxes className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">Add New Material</h2>
            <p className="text-xs sm:text-sm text-gray-500">Enter material details to add a new item to inventory</p>
          </div>
        </div>

        <form onSubmit={handleMaterialSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <Input label="Material Name" value={materialForm.name} onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })} required icon={Boxes} placeholder="Enter material name" />
          </div>
          <div className="md:col-span-2">
            <Select
              label="Unit"
              value={materialForm.unit}
              onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
              options={[
                { value: 'Kg', label: 'Kg' },
                { value: 'Gram', label: 'Gram' },
                { value: 'Piece', label: 'Piece' },
                { value: 'Meter', label: 'Meter' },
                { value: 'Roll', label: 'Roll' },
                { value: 'Liter', label: 'Liter' },
              ]}
            />
          </div>
          <div className="md:col-span-2">
            <Input label="Minimum Stock" type="number" value={materialForm.minimumStock} onChange={(e) => setMaterialForm({ ...materialForm, minimumStock: parseFloat(e.target.value) })} required icon={Boxes} placeholder="0" />
          </div>
          <div className="md:col-span-2">
            <Input label="Default Rate (₹)" type="number" step="0.01" value={materialForm.defaultRate} onChange={(e) => setMaterialForm({ ...materialForm, defaultRate: parseFloat(e.target.value) })} required icon={Boxes} placeholder="0.00" />
          </div>
          <div className="md:col-span-2">
            <Input label="Current Quantity" type="number" value={materialForm.currentQuantity} onChange={(e) => setMaterialForm({ ...materialForm, currentQuantity: parseFloat(e.target.value) })} required icon={Boxes} placeholder="0" />
          </div>
          <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-end gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {editingMaterialId ? 'Update Material' : 'Add Material'}
            </Button>
            {editingMaterialId && (
              <Button type="button" variant="cancel" onClick={() => { setEditingMaterialId(null); setMaterialForm({ name: '', unit: 'Kg', minimumStock: 10, defaultRate: 0, currentQuantity: 0 }); }}>Cancel</Button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-none sm:rounded-lg sm:rounded-t-xl shadow-sm border-0 sm:border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
            <ShoppingCart className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">New Purchase</h2>
            <p className="text-xs sm:text-sm text-gray-500">Record a new material purchase with supplier details</p>
          </div>
        </div>

        <form onSubmit={handlePurchaseSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <Select
              label="Material"
              value={purchaseForm.materialId}
              onChange={(e) => setPurchaseForm({ ...purchaseForm, materialId: e.target.value })}
              options={materials.map((m) => ({ value: m._id, label: m.name }))}
              required
            />
          </div>
          <div className="md:col-span-3">
            <Input label="Quantity" type="number" step="0.01" value={purchaseForm.quantity} onChange={(e) => setPurchaseForm({ ...purchaseForm, quantity: parseFloat(e.target.value) })} required icon={ShoppingCart} placeholder="Enter quantity" />
          </div>
          <div className="md:col-span-3">
            <Input label="Rate (₹)" type="number" step="0.01" value={purchaseForm.rate} onChange={(e) => setPurchaseForm({ ...purchaseForm, rate: parseFloat(e.target.value) })} required icon={ShoppingCart} placeholder="Enter rate" />
          </div>
          <div className="md:col-span-3">
            <Input label="Supplier" value={purchaseForm.supplier} onChange={(e) => setPurchaseForm({ ...purchaseForm, supplier: e.target.value })} icon={ShoppingCart} placeholder="Enter supplier name" />
          </div>
          <div className="md:col-span-4">
            <Input label="Invoice Number" value={purchaseForm.invoiceNumber} onChange={(e) => setPurchaseForm({ ...purchaseForm, invoiceNumber: e.target.value })} icon={ShoppingCart} placeholder="Enter invoice number" />
          </div>
          <div className="md:col-span-4">
            <Input label="Notes" value={purchaseForm.notes} onChange={(e) => setPurchaseForm({ ...purchaseForm, notes: e.target.value })} icon={ShoppingCart} placeholder="Enter notes (optional)" />
          </div>
          <div className="md:col-span-4 flex items-end gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {editingPurchaseId ? 'Update Purchase' : 'Add Purchase'}
            </Button>
            {editingPurchaseId && (
              <Button type="button" variant="cancel" onClick={() => { setEditingPurchaseId(null); setPurchaseForm({ materialId: '', quantity: '', rate: '', supplier: '', invoiceNumber: '', notes: '' }); }}>Cancel</Button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Qty</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Min Stock</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Default Rate</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {materials.map((m) => (
                <tr key={m._id} className={editingMaterialId === m._id ? 'bg-blue-50' : ''}>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">{m.name}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">{m.unit}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">{m.currentQuantity}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">{m.minimumStock}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">₹{m.defaultRate}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4"><span className={getStockStatus(m).color}>{getStockStatus(m).text}</span></td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">
                    <Button variant="link" onClick={() => handleEditMaterial(m)}>Edit</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Material</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                <th className="px-4 sm:px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {purchases.map((p) => (
                <tr key={p._id} className={editingPurchaseId === p._id ? 'bg-blue-50' : ''}>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">{p.materialId?.name}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">{p.quantity} {p.materialId?.unit}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">₹{p.rate}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">₹{p.totalCost}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">{p.supplier || '-'}</td>
                  <td className="px-4 sm:px-4 sm:px-6 py-4">
                    <Button variant="link" onClick={() => handleEditPurchase(p)}>Edit</Button>
                    <Button variant="delete" onClick={() => handleDeletePurchase(p._id)}>Delete</Button>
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

export default Materials;
