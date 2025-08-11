import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks';
import {
  Sidebar,
  DashboardHome,
  UserManagement,
  SystemSettings,
  Reports,
  Analytics,
  ProjectDetails,
  UserDetails
} from './admin';

export const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false); // Control sidebar toggle

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Collapsible Sidebar */}
      <Sidebar user={user} onLogout={logout} collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main content area adjusts left margin based on sidebar state */}
      <div className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-8"
        >
          <Routes>
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardHome user={user} />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/settings" element={<SystemSettings />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/project-details" element={<ProjectDetails />} />
            <Route path="/user-details" element={<UserDetails />} />

          </Routes>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
