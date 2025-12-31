import React from 'react';
import useAuth from '../../hooks/useAuth';

export default function Navbar() {
  const { user } = useAuth();
  return (
    <header className="bg-white border-b p-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button className="md:hidden">☰</button>
        <h1 className="text-lg font-semibold">Welcome{user ? `, ${user.name}` : ''}</h1>
      </div>
      <div className="text-sm text-gray-600">{user?.role}</div>
    </header>
  );
}
