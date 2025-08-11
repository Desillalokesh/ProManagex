import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks';
import {
  Sidebar,
  DashboardHome,
  TeamOverview,
  ProjectManagement,
  TaskAssignment,
  Performance
} from './teamleader';

export const TeamLeaderDashboard = () => {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false); // Sidebar toggle state

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar with collapse functionality */}
      <Sidebar user={user} onLogout={logout} collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main content shifts based on sidebar state */}
      <div className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-8"
        >
          <Routes>
            <Route path="/" element={<Navigate to="/teamleader/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardHome user={user} />} />
            <Route path="/team" element={<TeamOverview />} />
            <Route path="/projects" element={<ProjectManagement />} />
            <Route path="/tasks" element={<TaskAssignment />} />
            <Route path="/performance" element={<Performance />} />
          </Routes>
        </motion.div>
      </div>
    </div>
  );
};

export default TeamLeaderDashboard;
