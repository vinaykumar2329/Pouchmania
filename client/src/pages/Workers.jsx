import { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { workersAPI } from '../api';
import { Input, Select, Button } from '../components/FormElements';

const Workers = () => {
  const [workers, setWorkers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });

  useEffect(() => {
    loadWorkers();
  }, []);

  const loadWorkers = async () => {
    try {
      const res = await workersAPI.getAll();
      setWorkers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await workersAPI.update(editingId, form);
        setEditingId(null);
      } else {
        await workersAPI.create(form);
      }
      setForm({ name: '', phone: '', email: '', password: '' });
      loadWorkers();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (worker) => {
    setEditingId(worker._id);
    setForm({ name: worker.name, phone: worker.phone || '', email: worker.email || '' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', phone: '', email: '' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this worker?')) {
      await workersAPI.delete(id);
      if (editingId === id) {
        setEditingId(null);
        setForm({ name: '', phone: '', email: '' });
      }
      loadWorkers();
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="bg-white rounded-none sm:rounded-lg sm:rounded-t-xl shadow-sm border-0 sm:border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
            <Users className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-lg sm:text-xl font-semibold text-gray-900">Add New Worker</h2>
            <p className="text-xs sm:text-sm text-gray-500">Enter worker details to add a new team member</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required icon={Users} placeholder="Enter worker name" />
          </div>
          <div className="md:col-span-3">
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} icon={Users} placeholder="Enter phone number" />
          </div>
          <div className="md:col-span-3">
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} icon={Users} placeholder="Enter email address" />
          </div>
          {!editingId && (
            <div className="md:col-span-3">
              <Input label="Password" type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} icon={Users} placeholder="Enter password" />
            </div>
          )}
          <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-end gap-2">
            <Button type="submit" className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {editingId ? 'Update Worker' : 'Add Worker'}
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
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {workers.map((w) => (
                <tr key={w._id} className={editingId === w._id ? 'bg-blue-50' : ''}>
                  <td className="px-4 sm:px-6 py-4">{w.name}</td>
                  <td className="px-4 sm:px-6 py-4">{w.phone || '-'}</td>
                  <td className="px-4 sm:px-6 py-4">{w.email || '-'}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <Button variant="link" onClick={() => handleEdit(w)}>Edit</Button>
                    <Button variant="delete" onClick={() => handleDelete(w._id)}>Delete</Button>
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

export default Workers;
