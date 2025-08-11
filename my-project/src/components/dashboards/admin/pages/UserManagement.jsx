import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserCheck, Shield, UserX, Plus, Search, Filter, Grid, List, X, Mail, Lock, User, Crown, CheckCircle, XCircle } from 'lucide-react';
import { apiService } from '../../../../services';
import { toast } from 'react-toastify';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 4;
  const [formErrors, setFormErrors] = useState({});

  const [viewMode, setViewMode] = useState('table');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user',
    is_active: true,
  });
  const [showPassword, setShowPassword] = useState(false);
const [passwordValid, setPasswordValid] = useState(true);
const [passwordCriteria, setPasswordCriteria] = useState({
  length: false,
  uppercase: false,
  lowercase: false,
  digit: false,
  specialChar: false
});

  const fetchUsers = async () => {
    const response = await apiService.get('/auth/manage-users/');
    if (response.success) {
      setUsers(response.data);
    }
    setLoading(false);
  };

const handleAddUser = async () => {
  const isPasswordValid = Object.values(passwordCriteria).every(Boolean);

  // Clear previous form errors
  setFormErrors({});

  // Frontend validation
  if (!formData.username || !formData.email || !formData.password || !formData.role) {
    setFormErrors({ general: 'Please fill in all required fields!' });
    return;
  }

  if (!isPasswordValid) {
    setFormErrors({ general: 'Password does not meet the required criteria!' });
    return;
  }

  setLoading(true);

  try {
    const response = await apiService.post('/auth/manage-users/', formData);

    if (response.status === 201 || response.status === 200) {
      // Success
      setIsModalOpen(false);
      fetchUsers();

      // Reset form
      setFormData({
        username: '',
        email: '',
        password: '',
        role: 'user',
        is_active: true
      });

      setPasswordCriteria({
        length: false,
        uppercase: false,
        lowercase: false,
        digit: false,
        specialChar: false
      });

      setFormErrors({});
    } else {
      setFormErrors({ general: 'Failed to create user. Please try again. Username or Email already existed' });
    }
  } catch (error) {
    // Handle backend validation errors
    if (error.response?.status === 400 && error.response?.data) {
      setFormErrors(error.response.data);
    } else {
      setFormErrors({ general: 'An unexpected error occurred.' });
    }
  } finally {
    setLoading(false);
  }
};


// Helper function
const capitalize = (str) =>
  str.charAt(0).toUpperCase() + str.slice(1).replace('_', ' ');




  const handleRoleChange = async (id, newRole) => {
    const response = await apiService.put('/auth/manage-users/', { id, role: newRole });
    if (response.success) {
      setUsers(users.map(u => u.id === id ? { ...u, role: newRole } : u));
    }
  };

  const handleStatusChange = async (id, isActive) => {
    const response = await apiService.put('/auth/manage-users/', { id, is_active: isActive });
    if (response.success) {
      setUsers(users.map(u => u.id === id ? { ...u, is_active: isActive } : u));
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });
  const indexOfLastUser = currentPage * usersPerPage;
const indexOfFirstUser = indexOfLastUser - usersPerPage;
const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

const totalPages = Math.ceil(filteredUsers.length / usersPerPage);


  const totalUsers = users.length;
  const totalTeamLeaders = users.filter(user => user.role === 'teamleader').length;
  const totalActive = users.filter(user => user.is_active).length;
  const totalInactive = users.filter(user => !user.is_active).length;

 useEffect(() => {
  fetchUsers();
}, []);

useEffect(() => {
  setCurrentPage(1);
}, [searchTerm, filterRole]);

  const statsCards = [
    {
      title: 'Total Users',
      value: totalUsers,
      icon: Users,
      color: 'blue',
      gradient: 'from-blue-500 via-blue-600 to-blue-700',
      lightBg: 'from-blue-50 to-blue-100',
      iconBg: 'bg-blue-500',
      shadow: 'shadow-blue-500/20'
    },
    {
      title: 'Team Leaders',
      value: totalTeamLeaders,
      icon: Shield,
      color: 'indigo',
      gradient: 'from-indigo-500 via-indigo-600 to-indigo-700',
      lightBg: 'from-indigo-50 to-indigo-100',
      iconBg: 'bg-indigo-500',
      shadow: 'shadow-indigo-500/20'
    },
    {
      title: 'Active Users',
      value: totalActive,
      icon: UserCheck,
      color: 'emerald',
      gradient: 'from-emerald-500 via-emerald-600 to-emerald-700',
      lightBg: 'from-emerald-50 to-emerald-100',
      iconBg: 'bg-emerald-500',
      shadow: 'shadow-emerald-500/20'
    },
    {
      title: 'Inactive Users',
      value: totalInactive,
      icon: UserX,
      color: 'red',
      gradient: 'from-red-500 via-red-600 to-red-700',
      lightBg: 'from-red-50 to-red-100',
      iconBg: 'bg-red-500',
      shadow: 'shadow-red-500/20'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12
      }
    }
  };

  const cardVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    },
    hover: {
      y: -8,
      scale: 1.03,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25
      }
    }
  };

  const modalVariants = {
    hidden: {
      opacity: 0,
      scale: 0.8,
      y: 50
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    },
    exit: {
      opacity: 0,
      scale: 0.8,
      y: 50,
      transition: {
        duration: 0.2
      }
    }
  };

  const getUserInitial = (username) => {
    return username ? username.charAt(0).toUpperCase() : 'U';
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return Crown;
      case 'teamleader':
        return Shield;
      default:
        return User;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'from-purple-500 to-purple-700';
      case 'teamleader':
        return 'from-blue-500 to-blue-700';
      default:
        return 'from-gray-500 to-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(147,197,253,0.1),transparent_50%)]"></div>
      
      <div className="relative z-10 p-4 sm:p-6 lg:p-8">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="max-w-7xl mx-auto"
        >
          {/* Header Section */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-6"
          >
            <div className="relative">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 bg-clip-text text-transparent mb-3">
                  User Management
                </h1>
                <p className="text-gray-600 text-lg font-medium">Manage your team members and their permissions</p>
              </motion.div>
              <motion.div
                className="absolute -top-2 -left-2 w-20 h-20 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full opacity-10 blur-xl"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.1, 0.2, 0.1]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </div>
            
            <motion.button 
              variants={itemVariants}
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsModalOpen(true)} 
              className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 hover:from-blue-700 hover:via-blue-800 hover:to-blue-900 text-white px-8 py-4 rounded-2xl font-semibold shadow-lg hover:shadow-2xl transition-all duration-300 flex items-center gap-3 relative overflow-hidden group"
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                initial={{ x: '-100%' }}
                whileHover={{ x: '100%' }}
                transition={{ duration: 0.6 }}
              />
              <Plus className="w-5 h-5 relative z-10" />
              <span className="relative z-10">Add User</span>
            </motion.button>
          </motion.div>

          {/* Statistics Cards */}
          <motion.div 
            variants={itemVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
          >
            {statsCards.map((card, index) => (
              <motion.div
                key={card.title}
                variants={cardVariants}
                whileHover="hover"
                className={`relative bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl ${card.shadow} border border-white/50 overflow-hidden group cursor-pointer`}
              >
                {/* Background Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${card.lightBg} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                
                {/* Content */}
                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold mb-2 uppercase tracking-wide">{card.title}</p>
                    <motion.p 
                      className="text-4xl font-bold text-gray-900"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.1 + 0.5, type: "spring", stiffness: 200 }}
                    >
                      {card.value}
                    </motion.p>
                  </div>
                  <motion.div 
                    className={`${card.iconBg} p-4 rounded-2xl shadow-lg`}
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <card.icon className="w-7 h-7 text-white" />
                  </motion.div>
                </div>
                
                {/* Animated Border */}
                <motion.div 
                  className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${card.gradient} rounded-full`}
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ delay: index * 0.1 + 0.7, duration: 0.8 }}
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Search and Filter Section */}
          <motion.div 
            variants={itemVariants}
            className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-white/50 mb-10 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 to-transparent opacity-50"></div>
            <div className="relative z-10 flex flex-col lg:flex-row gap-6 items-end">
              <div className="relative flex-1">
                <motion.div
                  whileFocus={{ scale: 1.02 }}
                  className="relative"
                >
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by username..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border-2 border-blue-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white/90 backdrop-blur-sm transition-all duration-300 text-gray-700 placeholder-gray-400"
                  />
                </motion.div>
              </div>
              
              <div className="relative">
                <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-400 w-5 h-5 z-10" />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="pl-12 pr-10 py-4 border-2 border-blue-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white/90 backdrop-blur-sm transition-all duration-300 appearance-none cursor-pointer min-w-[180px] text-gray-700"
                >
                  <option value="all">All Roles</option>
                  <option value="user">User</option>
                  <option value="teamleader">Team Leader</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              
              {/* View Toggle */}
              <div className="flex bg-blue-50 rounded-2xl p-2 border border-blue-100">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setViewMode('table')}
                  className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    viewMode === 'table' 
                      ? 'bg-white text-blue-700 shadow-lg shadow-blue-500/20 border border-blue-200' 
                      : 'text-blue-600 hover:text-blue-800 hover:bg-blue-100/50'
                  }`}
                >
                  <List className="w-5 h-5" />
                  <span className="hidden sm:inline">Table</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setViewMode('card')}
                  className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    viewMode === 'card' 
                      ? 'bg-white text-blue-700 shadow-lg shadow-blue-500/20 border border-blue-200' 
                      : 'text-blue-600 hover:text-blue-800 hover:bg-blue-100/50'
                  }`}
                >
                  <Grid className="w-5 h-5" />
                  <span className="hidden sm:inline">Cards</span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Users Display */}
          <motion.div variants={itemVariants}>
            <AnimatePresence mode="wait">
              {viewMode === 'table' ? (
                <motion.div
                  key="table"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden"
                >
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white">
                          <th className="px-8 py-6 text-left text-sm font-bold uppercase tracking-wider">User</th>
                          <th className="px-8 py-6 text-left text-sm font-bold uppercase tracking-wider">Email</th>
                          <th className="px-8 py-6 text-left text-sm font-bold uppercase tracking-wider">Role</th>
                          <th className="px-8 py-6 text-left text-sm font-bold uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-blue-100">
                        <AnimatePresence>
                          {currentUsers.map((user, index) => (
                            <motion.tr 
                              key={user.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 20 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.9)" }}
                              className="hover:bg-white/90 transition-all duration-300 group"
                            >
                              <td className="px-8 py-6 whitespace-nowrap">
                                <div className="flex items-center gap-4">
                                  <motion.div 
                                    className={`w-12 h-12 bg-gradient-to-br ${getRoleColor(user.role)} rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg`}
                                    whileHover={{ scale: 1.1, rotate: 5 }}
                                    transition={{ type: "spring", stiffness: 300 }}
                                  >
                                    {getUserInitial(user.username)}
                                  </motion.div>
                                  <div>
                                    <div className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                                      {user.username}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap">
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Mail className="w-4 h-4" />
                                  <span>{user.email}</span>
                                </div>
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap">
                                <select
                                  value={user.role}
                                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                  className="px-4 py-3 border-2 border-blue-100 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-sm font-semibold text-gray-700 shadow-sm hover:shadow-md transition-all duration-300"
                                >
                                  <option value="user">User</option>
                                  <option value="teamleader">Team Leader</option>
                                  <option value="admin">Admin</option>
                                </select>
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap">
                                <select
                                  value={user.is_active ? 'active' : 'inactive'}
                                  onChange={(e) => handleStatusChange(user.id, e.target.value === 'active')}
                                  className={`px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-300 ${
                                    user.is_active 
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 focus:ring-emerald-500/20 focus:border-emerald-500' 
                                      : 'border-red-200 bg-red-50 text-red-800 focus:ring-red-500/20 focus:border-red-500'
                                  }`}
                                >
                                  <option value="active">Active</option>
                                  <option value="inactive">Inactive</option>
                                </select>
                              </td>
                            </motion.tr>
                          ))}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="cards"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                >
                  <AnimatePresence>
{currentUsers.map((user, index) => (
                        <motion.div
                        key={user.id}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        whileHover="hover"
                        transition={{ delay: index * 0.1 }}
                        className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl hover:shadow-2xl border border-white/50 p-8 transition-all duration-300 relative overflow-hidden group"
                      >
                        {/* Background Gradient Effect */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        
                        <div className="relative z-10">
                          {/* User Avatar and Info */}
                          <div className="flex items-center mb-6">
                            <motion.div 
                              className={`w-16 h-16 bg-gradient-to-br ${getRoleColor(user.role)} rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg mr-4`}
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              {getUserInitial(user.username)}
                            </motion.div>
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-700 transition-colors">
                                {user.username}
                              </h3>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Mail className="w-4 h-4" />
                                <p className="text-sm truncate">{user.email}</p>
                              </div>
                            </div>
                          </div>

                          {/* Role Badge */}
                          <div className="mb-6">
                            <div className="flex items-center gap-2">
                              {React.createElement(getRoleIcon(user.role), { className: "w-4 h-4" })}
                              <span className={`inline-flex px-4 py-2 rounded-full text-sm font-bold border-2 ${
                                user.role === 'admin' 
                                  ? 'bg-purple-50 text-purple-800 border-purple-200' 
                                  : user.role === 'teamleader'
                                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                                  : 'bg-gray-50 text-gray-800 border-gray-200'
                              }`}>
                                {user.role === 'teamleader' ? 'Team Leader' : user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                              </span>
                            </div>
                          </div>

                          {/* Controls */}
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                <User className="w-4 h-4" />
                                Role
                              </label>
                              <select
                                value={user.role}
                                onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                className="w-full px-4 py-3 border-2 border-blue-100 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-sm font-semibold text-gray-700 shadow-sm hover:shadow-md transition-all duration-300"
                              >
                                <option value="user">User</option>
                                <option value="teamleader">Team Leader</option>
                                <option value="admin">Admin</option>
                              </select>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                {user.is_active ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                Status
                              </label>
                              <select
                                value={user.is_active ? 'active' : 'inactive'}
                                onChange={(e) => handleStatusChange(user.id, e.target.value === 'active')}
                                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-300 ${
                                  user.is_active 
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 focus:ring-emerald-500/20 focus:border-emerald-500' 
                                    : 'border-red-200 bg-red-50 text-red-800 focus:ring-red-500/20 focus:border-red-500'
                                }`}
                              >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                              </select>
                            </div>
                          </div>

                          {/* Status Indicator */}
                          <div className="mt-6 pt-4 border-t border-gray-200">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-gray-500">Current Status</span>
                              <motion.div 
                                className={`flex items-center gap-2 ${user.is_active ? 'text-emerald-600' : 'text-red-600'}`}
                                whileHover={{ scale: 1.05 }}
                              >
                                <motion.div 
                                  className={`w-3 h-3 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-red-500'}`}
                                  animate={{ scale: user.is_active ? [1, 1.2, 1] : 1 }}
                                  transition={{ duration: 2, repeat: user.is_active ? Infinity : 0 }}
                                />
                                <span className="text-sm font-bold">{user.is_active ? 'Active' : 'Inactive'}</span>
                              </motion.div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          {/* Pagination Controls */}
{totalPages > 1 && (
  <div className="flex justify-center items-center mt-10 gap-2">
    <button
      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
      disabled={currentPage === 1}
      className="px-4 py-2 text-sm font-semibold bg-white border rounded-lg shadow hover:bg-blue-50 disabled:opacity-40"
    >
      Previous
    </button>

    {[...Array(totalPages)].map((_, index) => (
      <button
        key={index}
        onClick={() => setCurrentPage(index + 1)}
        className={`px-4 py-2 text-sm font-semibold border rounded-lg shadow 
          ${currentPage === index + 1 
            ? 'bg-blue-600 text-white border-blue-600' 
            : 'bg-white hover:bg-blue-50'}`}
      >
        {index + 1}
      </button>
    ))}

    <button
      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
      disabled={currentPage === totalPages}
      className="px-4 py-2 text-sm font-semibold bg-white border rounded-lg shadow hover:bg-blue-50 disabled:opacity-40"
    >
      Next
    </button>
  </div>
)}


          {/* Add User Modal */}
          <AnimatePresence>
            {isModalOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                onClick={() => setIsModalOpen(false)}
              >
                <motion.div 
                  variants={modalVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Header */}
                  <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 px-8 py-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 animate-pulse"></div>
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <motion.div
                          whileHover={{ rotate: 180 }}
                          transition={{ duration: 0.3 }}
                          className="bg-white/20 p-2 rounded-xl"
                        >
                          <Plus className="w-6 h-6 text-white" />
                        </motion.div>
                        <h2 className="text-2xl font-bold text-white">Add New User</h2>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsModalOpen(false)}
                        className="bg-white/20 hover:bg-white/30 p-2 rounded-xl transition-colors duration-300"
                      >
                        <X className="w-5 h-5 text-white" />
                      </motion.button>
                    </div>
                  </div>
                  {Object.keys(formErrors).length > 0 && (
  <div className="bg-red-100 text-red-700 px-4 py-3 rounded-xl border border-red-200 shadow-sm mb-4 space-y-1 text-sm">
    {formErrors.general && <p>{formErrors.general}</p>}
    {formErrors.username && <p>Username: {formErrors.username}</p>}
    {formErrors.email && <p>Email: {formErrors.email}</p>}
    {formErrors.password && <p>Password: {formErrors.password}</p>}
  </div>
)}

                  
                  {/* Form */}
          <div className="p-8 space-y-6 bg-gradient-to-br from-white to-blue-50/30 max-h-[75vh] overflow-y-auto">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-600" />
                        Username <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter username"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        className="w-full px-4 py-4 border-2 border-blue-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 text-gray-700 placeholder-gray-400"
                      />
                    </motion.div>
                    
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-blue-600" />
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        placeholder="Enter email address"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-4 border-2 border-blue-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 text-gray-700 placeholder-gray-400"
                      />
                    </motion.div>
                    
                    <motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.3 }}
>
  <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
    <Lock className="w-4 h-4 text-blue-600" />
    Password<span className="text-red-500">*</span>
  </label>
  <div className="relative">
    <input
      type={showPassword ? 'text' : 'password'}
      placeholder="Enter password"
      value={formData.password}
      onChange={(e) => {
        const val = e.target.value;
        setFormData({ ...formData, password: val });

        // Validation checks
        const criteria = {
          length: val.length >= 8,
          uppercase: /[A-Z]/.test(val),
          lowercase: /[a-z]/.test(val),
          digit: /\d/.test(val),
          specialChar: /[!@#$%^&*]/.test(val)
        };
        setPasswordCriteria(criteria);

        // Overall valid
        setPasswordValid(Object.values(criteria).every(Boolean));
      }}
      className={`w-full px-4 py-4 border-2 ${passwordValid ? 'border-blue-100' : 'border-red-400'} rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 text-gray-700 placeholder-gray-400 pr-12`}
    />
    <button
      type="button"
      onClick={() => setShowPassword(prev => !prev)}
      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-sm text-blue-600 hover:text-blue-800"
    >
      {showPassword ? 'Hide' : 'Show'}
    </button>
  </div>

  {/* Hint Checklist */}
  <div className="mt-3 text-sm space-y-1">
    <p className={`flex items-center gap-2 ${passwordCriteria.length ? 'text-green-600' : 'text-red-500'}`}>
      {passwordCriteria.length ? '✅' : '❌'} At least 8 characters
    </p>
    <p className={`flex items-center gap-2 ${passwordCriteria.uppercase ? 'text-green-600' : 'text-red-500'}`}>
      {passwordCriteria.uppercase ? '✅' : '❌'} 1 uppercase letter
    </p>
    <p className={`flex items-center gap-2 ${passwordCriteria.lowercase ? 'text-green-600' : 'text-red-500'}`}>
      {passwordCriteria.lowercase ? '✅' : '❌'} 1 lowercase letter
    </p>
    <p className={`flex items-center gap-2 ${passwordCriteria.digit ? 'text-green-600' : 'text-red-500'}`}>
      {passwordCriteria.digit ? '✅' : '❌'} 1 number
    </p>
    <p className={`flex items-center gap-2 ${passwordCriteria.specialChar ? 'text-green-600' : 'text-red-500'}`}>
      {passwordCriteria.specialChar ? '✅' : '❌'} 1 special character (!@#$%^&*)
    </p>
  </div>
</motion.div>

                    
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        Role<span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="w-full px-4 py-4 border-2 border-blue-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 text-gray-700 appearance-none cursor-pointer"
                      >
                        <option value="user">User</option>
                        <option value="teamleader">Team Leader</option>
                        <option value="admin">Admin</option>
                      </select>
                    </motion.div>
                    
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                        Status<span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.is_active ? 'active' : 'inactive'}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'active' })}
                        className="w-full px-4 py-4 border-2 border-blue-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 text-gray-700 appearance-none cursor-pointer"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </motion.div>
                  </div>
                  
                  {/* Footer */}
                  <div className="px-8 py-6 bg-gray-50/80 backdrop-blur-sm flex justify-end gap-4 border-t border-gray-200">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-3 text-gray-700 bg-white border-2 border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-gray-300 font-semibold transition-all duration-300 shadow-sm hover:shadow-md"
                      onClick={() => setIsModalOpen(false)}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      whileHover={{ 
                        scale: 1.05,
                        boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)"
                      }}
                      whileTap={{ scale: 0.95 }}
                      className="px-8 py-3 bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 hover:from-blue-700 hover:via-blue-800 hover:to-blue-900 text-white rounded-2xl font-semibold shadow-lg transition-all duration-300 relative overflow-hidden group"
                      onClick={handleAddUser}
                    >
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                        initial={{ x: '-100%' }}
                        whileHover={{ x: '100%' }}
                        transition={{ duration: 0.6 }}
                      />
                      <span className="relative z-10">Create User</span>
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading Overlay */}
          <AnimatePresence>
            {loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 flex items-center justify-center bg-white/90 backdrop-blur-md z-50"
              >
                <div className="text-center">
                  <motion.div
                    className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-6"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.p 
                    className="text-blue-600 font-bold text-lg"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    Loading users...
                  </motion.p>
                  <motion.div
                    className="mt-4 flex justify-center gap-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-blue-500 rounded-full"
                        animate={{ y: [0, -10, 0] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.2
                        }}
                      />
                    ))}
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default UserManagement;