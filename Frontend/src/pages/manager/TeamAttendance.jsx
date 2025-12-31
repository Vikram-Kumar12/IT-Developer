import React, { useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';

export default function TeamAttendance() {
  const { axios } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get('/api/employees?limit=1000');
        setEmployees(res.data.data.employees || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [axios]);

  const fetchAttendance = async () => {
    if (!selectedUser) return alert('Select employee');
    setLoading(true);
    try {
      const res = await axios.get('/api/attendance/monthly', { params: { userId: selectedUser, month, year } });
      setAttendance(res.data.data.attendance || []);
    } catch (err) {
      alert('Error fetching attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (rec) => {
    const newStatus = prompt('Status', rec.status);
    if (newStatus == null) return;
    try {
      await axios.put(`/api/attendance/${rec._id}`, { status: newStatus });
      alert('Updated');
      fetchAttendance();
    } catch (err) {
      alert('Update failed');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Team Attendance</h2>

      <div className="mb-4 flex gap-2 items-center">
        <select value={selectedUser} onChange={e => setSelectedUser(e.target.value)} className="border p-2 rounded">
          <option value="">Select employee</option>
          {employees.map(emp => (
            <option value={emp.userId?._id} key={emp._id}>{emp.name} ({emp.userId?.email})</option>
          ))}
        </select>

        <input type="number" value={month} onChange={e => setMonth(e.target.value)} className="border p-2 rounded w-24" />
        <input type="number" value={year} onChange={e => setYear(e.target.value)} className="border p-2 rounded w-28" />

        <button onClick={fetchAttendance} className="px-3 py-1 bg-indigo-600 text-white rounded">Fetch</button>
      </div>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">CheckIn</th>
              <th className="px-4 py-2 text-left">CheckOut</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-4">Loading...</td></tr>
            ) : attendance.length === 0 ? (
              <tr><td colSpan={5} className="p-4">No records</td></tr>
            ) : (
              attendance.map(rec => (
                <tr key={rec._id} className="border-t">
                  <td className="px-4 py-2">{new Date(rec.date).toLocaleDateString()}</td>
                  <td className="px-4 py-2">{rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '-'}</td>
                  <td className="px-4 py-2">{rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '-'}</td>
                  <td className="px-4 py-2">{rec.status}</td>
                  <td className="px-4 py-2 text-center">
                    <button className="text-sm text-indigo-600" onClick={() => handleEdit(rec)}>Edit</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
