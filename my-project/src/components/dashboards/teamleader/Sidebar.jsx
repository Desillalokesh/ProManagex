import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Sidebar = ({ user, onLogout, collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/teamleader/dashboard', label: 'Profile', icon: '🏠' },
    { path: '/teamleader/team', label: 'Project Details', icon: '👥' },
    { path: '/teamleader/projects', label: 'Project Management', icon: '📁' },
    { path: '/teamleader/tasks', label: 'Email', icon: '📧' },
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
      initial={{ width: 250, x: -250 }}
      animate={{ 
        width: collapsed ? 80 : 280, 
        x: 0,
        boxShadow: collapsed 
          ? "0 4px 6px -1px rgba(59, 130, 246, 0.1)" 
          : "0 20px 25px -5px rgba(59, 130, 246, 0.1), 0 10px 10px -5px rgba(59, 130, 246, 0.04)"
      }}
      transition={{ 
        duration: 0.4,
        type: "spring",
        stiffness: 100,
        damping: 15
      }}
      className="bg-gradient-to-br from-white via-blue-50/30 to-white backdrop-blur-sm h-screen fixed left-0 top-0 z-10 border-r-2 border-blue-200/50 flex flex-col overflow-hidden"
    >
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <motion.div
          animate={{ 
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse"
          }}
          className="w-full h-full bg-gradient-to-br from-blue-600 via-transparent to-blue-400"
          style={{
            backgroundSize: "400% 400%"
          }}
        />
      </div>

      {/* Header */}
      <motion.div 
        className="relative flex items-center justify-between px-5 py-6 border-b border-blue-200/40 bg-gradient-to-r from-blue-50/50 to-white/80 backdrop-blur-sm"
        whileHover={{ backgroundColor: "rgba(239, 246, 255, 0.8)" }}
        transition={{ duration: 0.2 }}
      >
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: -20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -20 }}
              transition={{ duration: 0.3, type: "spring" }}
            >
              <motion.h2 
                className="text-xl font-bold bg-gradient-to-r from-blue-700 to-blue-900 bg-clip-text text-transparent"
                initial={{ y: -10 }}
                animate={{ y: 0 }}
                transition={{ delay: 0.1 }}
              >
                Team Leader Panel
              </motion.h2>
              <motion.p 
                className="text-sm text-blue-600/80 font-medium mt-1"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Hi, {user?.first_name || user?.username}! 👋
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
        
        <motion.button
          onClick={() => setCollapsed(!collapsed)}
          className="relative text-blue-600 hover:text-blue-800 p-2 rounded-xl hover:bg-blue-100/60 transition-all duration-300 group"
          whileHover={{ 
            scale: 1.1,
            rotate: collapsed ? 180 : -180,
            backgroundColor: "rgba(219, 234, 254, 0.8)"
          }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <motion.div
            animate={{ rotate: collapsed ? 0 : 180 }}
            transition={{ duration: 0.3 }}
          >
            {collapsed ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
          </motion.div>
          <motion.div
            className="absolute inset-0 rounded-xl bg-blue-200/20"
            initial={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.2, opacity: 1 }}
            transition={{ duration: 0.2 }}
          />
        </motion.button>
      </motion.div>

      {/* Nav Items */}
      <nav className="mt-2 flex-1 px-3 relative">
        {navItems.map((item, index) => (
          <motion.button
            key={item.path}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ 
              delay: 0.1 * index,
              type: "spring",
              stiffness: 100,
              damping: 10
            }}
            onClick={() => handleNavigation(item.path)}
            className={`relative w-full text-left px-4 py-4 my-1 flex items-center space-x-4 rounded-xl transition-all duration-300 group overflow-hidden ${
              location.pathname === item.path
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25 transform scale-[1.02]'
                : 'text-blue-700 hover:text-blue-800'
            }`}
            whileHover={{
              scale: location.pathname === item.path ? 1.02 : 1.05,
              x: 5,
              backgroundColor: location.pathname === item.path 
                ? undefined 
                : "rgba(219, 234, 254, 0.6)"
            }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Background Animation */}
            {location.pathname !== item.path && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-blue-100/40 to-blue-200/40 rounded-xl"
                initial={{ x: "-100%" }}
                whileHover={{ x: "0%" }}
                transition={{ duration: 0.3 }}
              />
            )}
            
            {/* Active Indicator */}
            {location.pathname === item.path && (
              <motion.div
                className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r-full"
                layoutId="activeIndicator"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            
            <motion.span 
              className="text-2xl relative z-10"
              whileHover={{ scale: 1.2, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              {item.icon}
            </motion.span>
            
            <AnimatePresence>
              {!collapsed && (
                <motion.span 
                  className="font-semibold relative z-10 text-base"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
            
            {/* Hover Glow Effect */}
            <motion.div
              className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100"
              style={{
                background: "radial-gradient(circle at center, rgba(59, 130, 246, 0.1) 0%, transparent 70%)"
              }}
              transition={{ duration: 0.3 }}
            />
          </motion.button>
        ))}
      </nav>

      {/* Logout Button */}
      <motion.div 
        className="px-4 py-4 border-t border-blue-200/40 bg-gradient-to-r from-white/50 to-blue-50/30 backdrop-blur-sm"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <motion.button
          onClick={handleLogout}
          className="relative w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-4 rounded-xl font-semibold flex items-center justify-center space-x-3 overflow-hidden group shadow-lg shadow-red-500/25"
          whileHover={{ 
            scale: 1.05,
            boxShadow: "0 10px 25px -5px rgba(239, 68, 68, 0.4)",
            backgroundImage: "linear-gradient(to right, #ef4444, #dc2626)"
          }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          {/* Animated Background */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-red-400 to-red-500"
            initial={{ x: "-100%" }}
            whileHover={{ x: "0%" }}
            transition={{ duration: 0.3 }}
          />
          
          <motion.span 
            className="text-xl relative z-10"
            whileHover={{ rotate: 15 }}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
          >
            🚪
          </motion.span>
          
          <AnimatePresence>
            {!collapsed && (
              <motion.span 
                className="relative z-10"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
          
          {/* Shimmer Effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
            initial={{ x: "-200%" }}
            whileHover={{ x: "200%" }}
            transition={{ duration: 0.6 }}
          />
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default Sidebar;