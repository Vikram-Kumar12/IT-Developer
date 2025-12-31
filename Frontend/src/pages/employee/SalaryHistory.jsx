import React, { useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';

export default function SalaryHistory() {
  const { axios, user } = useAuth();
  const [salaries, setSalaries] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`/api/salary/history/${user?.id || user?._id}`);
        setSalaries(res.data.data.salaries || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [axios, user]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Salary History</h2>
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr>
              <th className="px-4 py-2">Month</th>
              <th className="px-4 py-2">Base</th>
              <th className="px-4 py-2">Bonus</th>
              <th className="px-4 py-2">Total</th>
              <th className="px-4 py-2">Paid On</th>
            </tr>
          </thead>
          <tbody>
            {salaries.length === 0 ? (
              <tr><td colSpan={5} className="p-4">No records</td></tr>
            ) : (
              salaries.map(s => (
                <tr key={s._id} className="border-t">
                  <td className="px-4 py-2">{s.month}/{s.year}</td>
                  <td className="px-4 py-2">{s.baseSalary}</td>
                  <td className="px-4 py-2">{s.bonus}</td>
                  <td className="px-4 py-2">{s.baseSalary + s.bonus}</td>
                  <td className="px-4 py-2">{s.paidOn ? new Date(s.paidOn).toLocaleDateString() : '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
