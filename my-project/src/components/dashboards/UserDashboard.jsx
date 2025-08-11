import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks';
import {
  Sidebar,
  DashboardHome,
  ProfilePage,
  ProjectsPage,
  ProjectDetailsPage,
  EmailPage,
} from './user';

export const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false); // 🔸 track sidebar state

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <Sidebar user={user} onLogout={logout} collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main Content */}
      <motion.div
        initial={{ marginLeft: 250 }}
        animate={{ marginLeft: collapsed ? 80 : 250 }}
        transition={{ duration: 0.3 }}
        className="flex-1 p-8"
      >
        <Routes>
          <Route path="/" element={<Navigate to="/user/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardHome user={user} />} />
          <Route path="/profile" element={<ProfilePage user={user} />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/project-details" element={<ProjectDetailsPage />} />
          <Route path="/email" element={<EmailPage />} />
        </Routes>
      </motion.div>
    </div>
  );
};

export default UserDashboard;
