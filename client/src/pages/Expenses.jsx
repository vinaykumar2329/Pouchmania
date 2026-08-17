import { useState, useEffect } from 'react';
import { Receipt } from 'lucide-react';
import { expensesAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], category: '', amount: '', description: '', paymentMethod: 'CASH', notes: '' });

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const res = await expensesAPI.getAll();
      setExpenses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, amount: parseFloat(form.amount) };
      if (editingId) {
        await expensesAPI.update(editingId, data);
        setEditingId(null);
      } else {
        await expensesAPI.create(data);
      }
      setForm({ date: new Date().toISOString().split('T')[0], category: '', amount: '', description: '', paymentMethod: 'CASH', notes: '' });
      loadExpenses();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense._id);
    setForm({
      date: new Date(expense.date).toISOString().split('T')[0],
      category: expense.category,
      amount: expense.amount,
      description: expense.description || '',
      paymentMethod: expense.paymentMethod,
      notes: expense.notes || ''
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ date: new Date().toISOString().split('T')[0], category: '', amount: '', description: '', paymentMethod: 'CASH', notes: '' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this expense?')) {
      await expensesAPI.delete(id);
      if (editingId === id) {
        handleCancelEdit();
      }
      loadExpenses();
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="bg-white rounded-none sm:rounded-lg sm:rounded-t-xl shadow-sm border-0 sm:border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
            <Receipt className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">Add New Expense</h2>
            <p className="text-xs sm:text-sm text-gray-500">Enter expense details to record a new transaction</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required icon={Receipt} />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
              options={[
                { value: 'Electricity', label: 'Electricity' },
                { value: 'Transport', label: 'Transport' },
                { value: 'Maintenance', label: 'Maintenance' },
                { value: 'Rent', label: 'Rent' },
                { value: 'Packaging', label: 'Packaging' },
                { value: 'Machine Repair', label: 'Machine Repair' },
                { value: 'Miscellaneous', label: 'Miscellaneous' },
                { value: 'Other', label: 'Other' },
              ]}
            />
          </div>
          <div className="md:col-span-3">
            <Input label="Amount (₹)" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required icon={Receipt} placeholder="0.00" />
          </div>
          <div className="md:col-span-3">
            <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} icon={Receipt} placeholder="Enter description" />
          </div>
          <div className="md:col-span-4">
            <Select
              label="Payment Method"
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              options={[
                { value: 'CASH', label: 'Cash' },
                { value: 'UPI', label: 'UPI' },
                { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                { value: 'OTHER', label: 'Other' },
              ]}
            />
          </div>
          <div className="md:col-span-4">
            <Input label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} icon={Receipt} placeholder="Enter notes (optional)" />
          </div>
          <div className="md:col-span-4 flex items-end gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {editingId ? 'Update Expense' : 'Add Expense'}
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
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment Method</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {expenses.map((e) => (
                <tr key={e._id} className={editingId === e._id ? 'bg-blue-50' : ''}>
                  <td className="px-4 sm:px-6 py-4">{new Date(e.date).toLocaleDateString()}</td>
                  <td className="px-4 sm:px-6 py-4">{e.category}</td>
                  <td className="px-4 sm:px-6 py-4">₹{e.amount}</td>
                  <td className="px-4 sm:px-6 py-4">{e.description || '-'}</td>
                  <td className="px-4 sm:px-6 py-4">{e.paymentMethod}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <Button variant="link" onClick={() => handleEdit(e)}>Edit</Button>
                    <Button variant="delete" onClick={() => handleDelete(e._id)}>Delete</Button>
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

export default Expenses;
