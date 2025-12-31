import React, { useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';

export default function Employees() {
  const { axios } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ search: '', department: '' });

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ userId: '', name: '', contact: '', department: '', role: 'employee' });

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ page, limit, ...filters }).toString();
      const res = await axios.get(`/api/employees?${q}`);
      setEmployees(res.data.data.employees || []);
      setTotalPages(res.data.data.pagination.totalPages || 1);
    } catch (err) {
      alert('Error fetching employees');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, limit]);

  const openAdd = () => {
    setEditing(null);
    setForm({ userId: '', name: '', contact: '', department: '', role: 'employee' });
    setShowForm(true);
  };

  const openEdit = (emp) => {
    setEditing(emp);
    setForm({
      userId: emp.userId?._id || '',
      name: emp.name,
      contact: emp.contact || '',
      department: emp.department || '',
      role: emp.role || 'employee',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await axios.put(`/api/employees/${editing._id}`, form);
        alert('Employee updated');
      } else {
        await axios.post('/api/employees', form);
        alert('Employee added');
      }
      setShowForm(false);
      fetchEmployees();
    } catch (err) {
      alert(err?.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete employee?')) return;
    try {
      await axios.delete(`/api/employees/${id}`);
      alert('Deleted');
      fetchEmployees();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const exportCSV = () => {
    const rows = employees.map(e => ({ name: e.name, email: e.userId?.email || '', department: e.department || '', role: e.role }));
    const csv = [Object.keys(rows[0] || {}).join(','), ...rows.map(r => Object.values(r).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employees.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Employees</h2>
        <div>
          <button className="mr-2 bg-green-600 text-white px-3 py-1 rounded" onClick={openAdd}>Add</button>
          <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={exportCSV}>Export CSV</button>
        </div>
      </div>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Department</th>
              <th className="px-4 py-2 text-left">Role</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-4">Loading...</td></tr>
            ) : employees.length === 0 ? (
              <tr><td colSpan={5} className="p-4">No records</td></tr>
            ) : (
              employees.map(emp => (
                <tr key={emp._id} className="border-t">
                  <td className="px-4 py-2">{emp.name}</td>
                  <td className="px-4 py-2">{emp.userId?.email || '-'}</td>
                  <td className="px-4 py-2">{emp.department || '-'}</td>
                  <td className="px-4 py-2">{emp.role}</td>
                  <td className="px-4 py-2 text-center">
                    <button className="mr-2 text-sm text-indigo-600" onClick={() => openEdit(emp)}>Edit</button>
                    <button className="text-sm text-red-600" onClick={() => handleDelete(emp._id)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div>
          <button onClick={() => setPage(p => Math.max(1, p-1))} className="px-3 py-1 bg-gray-200 mr-2">Prev</button>
          <button onClick={() => setPage(p => p+1)} className="px-3 py-1 bg-gray-200">Next</button>
        </div>
        <div>Page {page} / {totalPages}</div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-full max-w-lg">
            <h3 className="mb-4">{editing ? 'Edit' : 'Add'} Employee</h3>
            <form onSubmit={handleSubmit}>
              <label className="block mb-2">
                <span className="text-sm">Name</span>
                <input className="mt-1 block w-full border-gray-300 rounded" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </label>

              <label className="block mb-2">
                <span className="text-sm">Contact</span>
                <input className="mt-1 block w-full border-gray-300 rounded" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} />
              </label>

              <label className="block mb-2">
                <span className="text-sm">Department</span>
                <input className="mt-1 block w-full border-gray-300 rounded" value={form.department} onChange={e => setForm({...form, department: e.target.value})} />
              </label>

              <label className="block mb-4">
                <span className="text-sm">Role</span>
                <select className="mt-1 block w-full border-gray-300 rounded" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </label>

              <div className="flex justify-end">
                <button type="button" className="mr-2 px-3 py-1 bg-gray-200" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="px-3 py-1 bg-indigo-600 text-white">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
