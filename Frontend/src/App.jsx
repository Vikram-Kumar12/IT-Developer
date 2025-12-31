import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import AdminDashboard from './pages/admin/Dashboard';
import Employees from './pages/admin/Employees';
import TeamAttendance from './pages/manager/TeamAttendance';
import Profile from './pages/employee/Profile';
import AttendancePage from './pages/employee/Attendance';
import SalaryHistory from './pages/employee/SalaryHistory';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/admin/*" element={
            <ProtectedRoute roles={["admin"]}>
              <DashboardLayout>
                <Routes>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="employees" element={<Employees />} />
                  <Route path="" element={<Navigate to="dashboard" replace />} />
                </Routes>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/manager/*" element={
            <ProtectedRoute roles={["manager"]}>
              <DashboardLayout>
                <Routes>
                  <Route path="dashboard" element={<div>Manager Dashboard</div>} />
                  <Route path="team-attendance" element={<TeamAttendance />} />
                  <Route path="" element={<Navigate to="dashboard" replace />} />
                </Routes>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/employee/*" element={
            <ProtectedRoute roles={["employee"]}>
              <DashboardLayout>
                <Routes>
                  <Route path="dashboard" element={<div>Employee Dashboard</div>} />
                  <Route path="attendance" element={<AttendancePage />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="salary" element={<SalaryHistory />} />
                  <Route path="" element={<Navigate to="dashboard" replace />} />
                </Routes>
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}