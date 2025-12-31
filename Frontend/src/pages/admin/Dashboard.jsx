import React, { useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';

export default function AdminDashboard() {
  const { axios } = useAuth();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        // basic stats using existing endpoints
        const res = await axios.get('/api/employees?limit=1&page=1');
        const total = res.data?.data?.pagination?.totalEmployees || 0;
        const employees = await axios.get('/api/employees?limit=1000');
        const active = (employees.data?.data?.employees || []).filter(e => e.userId).length;

        setStats({ totalEmployees: total, activeEmployees: active, attendance: {}, salary: {} });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [axios]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-sm text-gray-500">Total Employees</h3>
        <p className="text-2xl font-semibold">{stats.totalEmployees}</p>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-sm text-gray-500">Active Employees</h3>
        <p className="text-2xl font-semibold">{stats.activeEmployees}</p>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-sm text-gray-500">Attendance (this month)</h3>
        <p className="text-2xl font-semibold">{stats.attendance.present || '-'}</p>
      </div>
    </div>
  );
}
