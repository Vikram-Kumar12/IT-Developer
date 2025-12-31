import React from 'react';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import useAuth from '../hooks/useAuth';

export default function DashboardLayout({ children }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar role={user?.role} />
      <div className="flex-1">
        <Navbar />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
