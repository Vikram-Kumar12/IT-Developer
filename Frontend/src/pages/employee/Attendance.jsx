import React, { useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';

export default function AttendancePage() {
  const { axios, user } = useAuth();
  const [todayRecord, setTodayRecord] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchToday = async () => {
    try {
      const month = new Date().getMonth() + 1;
      const year = new Date().getFullYear();
      const res = await axios.get('/api/attendance/monthly', { params: { userId: user.id || user._id || user?.id, month, year } });
      const att = res.data.data.attendance || [];
      setMonthly(att);
      const today = att.find(a => new Date(a.date).toDateString() === new Date().toDateString());
      setTodayRecord(today || null);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchToday();
  }, [axios, user]);

  const checkIn = async () => {
    try {
      setLoading(true);
      await axios.post('/api/attendance/check-in', { userId: user.id || user._id || user?.id });
      alert('Checked in');
      fetchToday();
    } catch (err) {
      alert(err?.response?.data?.message || 'Check-in failed');
    } finally { setLoading(false); }
  };

  const checkOut = async () => {
    try {
      setLoading(true);
      await axios.post('/api/attendance/check-out', { userId: user.id || user._id || user?.id });
      alert('Checked out');
      fetchToday();
    } catch (err) {
      alert(err?.response?.data?.message || 'Check-out failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Attendance</h2>

      <div className="mb-4 space-x-2">
        <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={checkIn} disabled={!!todayRecord?.checkIn || loading}>Check In</button>
        <button className="px-4 py-2 bg-red-600 text-white rounded" onClick={checkOut} disabled={!todayRecord?.checkIn || !!todayRecord?.checkOut || loading}>Check Out</button>
      </div>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">CheckIn</th>
              <th className="px-4 py-2 text-left">CheckOut</th>
              <th className="px-4 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {monthly.length === 0 ? (
              <tr><td colSpan={4} className="p-4">No records</td></tr>
            ) : (
              monthly.map(rec => (
                <tr key={rec._id} className="border-t">
                  <td className="px-4 py-2">{new Date(rec.date).toLocaleDateString()}</td>
                  <td className="px-4 py-2">{rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '-'}</td>
                  <td className="px-4 py-2">{rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '-'}</td>
                  <td className="px-4 py-2">{rec.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
