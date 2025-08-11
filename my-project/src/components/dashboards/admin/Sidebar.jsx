import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Sidebar = ({ user, onLogout, collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
{ path: '/admin/dashboard', label: 'Home', icon: '🏠' },
{ path: '/admin/users', label: 'User Management', icon: '👥' },
{ path: '/admin/settings', label: 'Project Management', icon: '📊' },
{ path: '/admin/reports', label: 'Project assign', icon: '📈' },
{ path: '/admin/project-details', label: 'Project Details', icon: '📂' },
{ path: '/admin/user-details', label: 'User Details', icon: '🧑‍💼' },
{ path: '/admin/analytics', label: 'Email', icon: '📧' },
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <motion.div
      initial={{ width: 280, x: -280 }}
      animate={{ 
        width: collapsed ? 80 : 280,
        x: 0
      }}
      exit={{ x: -280 }}
      transition={{ 
        type: "spring",
        stiffness: 100,
        damping: 20,
        duration: 0.6
      }}
      className="bg-gradient-to-b from-white via-blue-50/30 to-white backdrop-blur-sm shadow-2xl h-screen fixed left-0 top-0 z-50 border-r border-blue-200/50 flex flex-col overflow-hidden"
    >
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-blue-600/10 pointer-events-none" />
      
      {/* Header */}
      <motion.div 
        className="relative flex items-center justify-between px-6 py-6 border-b border-blue-100/70"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3 }}
              className="space-y-1"
            >
              <motion.h2 
                className="text-xl font-bold bg-gradient-to-r from-blue-700 to-blue-900 bg-clip-text text-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Admin Panel
              </motion.h2>
              <motion.p 
                className="text-sm text-blue-600/80 font-medium"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                Hi, {user?.first_name || user?.username}! 👋
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
        
        <motion.button
          onClick={() => setCollapsed(!collapsed)}
          className="relative text-blue-600 hover:text-blue-800 hover:bg-blue-100/60 p-2 rounded-full transition-all duration-300 group"
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
        >
          <motion.div
            animate={{ rotate: collapsed ? 0 : 180 }}
            transition={{ duration: 0.3 }}
          >
            {collapsed ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
          </motion.div>
          <div className="absolute inset-0 rounded-full bg-blue-500/20 scale-0 group-hover:scale-100 transition-transform duration-300" />
        </motion.button>
      </motion.div>

      {/* Nav Items */}
      <nav className="mt-2 flex-1 px-3 space-y-1">
        {navItems.map((item, index) => (
          <motion.button
            key={item.path}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ 
              delay: 0.1 * index + 0.3,
              type: "spring",
              stiffness: 100
            }}
            onClick={() => handleNavigation(item.path)}
            className={`relative w-full text-left px-4 py-4 flex items-center space-x-4 rounded-xl transition-all duration-300 group overflow-hidden ${
              location.pathname === item.path
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30 transform scale-105'
                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-800 hover:shadow-md hover:scale-102'
            }`}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Active indicator */}
            {location.pathname === item.path && (
              <motion.div
                className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r-full"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.3 }}
              />
            )}
            
            {/* Background shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            
            <motion.span 
              className="text-xl relative z-10"
              whileHover={{ scale: 1.2, rotate: 10 }}
              transition={{ duration: 0.2 }}
            >
              {item.icon}
            </motion.span>
            
            <AnimatePresence>
              {!collapsed && (
                <motion.span 
                  className="font-semibold relative z-10"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </nav>

      {/* Logout Button */}
      <motion.div 
        className="px-4 py-6 border-t border-blue-100/70 relative"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <motion.button
          onClick={handleLogout}
          className="relative w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-4 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg shadow-red-500/30 overflow-hidden group"
          whileHover={{ 
            scale: 1.02,
            y: -2,
            boxShadow: "0 10px 25px rgba(239, 68, 68, 0.4)"
          }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
          
          <motion.span 
            className="text-lg relative z-10"
            whileHover={{ rotate: 15 }}
            transition={{ duration: 0.2 }}
          >
            🚪
          </motion.span>
          
          <AnimatePresence>
            {!collapsed && (
              <motion.span 
                className="font-semibold relative z-10"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>
      
      {/* Bottom decorative element */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500" />
    </motion.div>
  );
};

export default Sidebar;