import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { hasRole } from '../utils/roleGuard';

export default function ProtectedRoute({ children, roles = [] }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (roles.length && !hasRole(user.role, roles)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
