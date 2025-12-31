import React from 'react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export default function Sidebar({ role }) {
  const { logout } = useAuth();

  const links = {
    admin: [
      { to: '/admin/dashboard', label: 'Dashboard' },
      { to: '/admin/employees', label: 'Employees' },
    ],
    manager: [
      { to: '/manager/dashboard', label: 'Dashboard' },
      { to: '/manager/team-attendance', label: 'Team Attendance' },
    ],
    employee: [
      { to: '/employee/dashboard', label: 'Dashboard' },
      { to: '/employee/attendance', label: 'Attendance' },
      { to: '/employee/profile', label: 'Profile' },
      { to: '/employee/salary', label: 'Salary' },
    ],
  };

  const nav = links[role] || [];

  return (
    <aside className="w-64 bg-white border-r hidden md:block">
      <div className="p-4 font-bold">EMS</div>
      <nav className="p-4">
        {nav.map(l => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => `block py-2 px-3 rounded ${isActive ? 'bg-indigo-100' : ''}`}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4">
        <button className="text-sm text-red-600" onClick={logout}>Logout</button>
      </div>
    </aside>
  );
}
