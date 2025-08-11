import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, User, Mail, Phone, Briefcase, Users, FolderOpen, Eye, Sparkles } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api/auth';

const UserDetails = () => {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFiltered(users);
    } else {
      const term = searchTerm.toLowerCase();
      setFiltered(users.filter(
        (user) =>
          user.first_name.toLowerCase().includes(term) ||
          user.last_name.toLowerCase().includes(term) ||
          user.role.toLowerCase().includes(term)
      ));
    }
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_BASE}/users/search/`, {
        headers: { Authorization: `Token ${token}` }
      });
      const data = await res.json();
      setUsers(data);
      setFiltered(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserDetails = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/users/${id}/details/`, {
        headers: { Authorization: `Token ${token}` }
      });
      const data = await res.json();
      setSelectedUser(data);
    } catch (err) {
      console.error('Failed to fetch user detail:', err);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    },
    hover: {
      y: -8,
      scale: 1.02,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: 'from-purple-500 to-purple-600',
      manager: 'from-blue-500 to-blue-600',
      leader: 'from-green-500 to-green-600',
      developer: 'from-orange-500 to-orange-600',
      designer: 'from-pink-500 to-pink-600',
      default: 'from-gray-500 to-gray-600'
    };
    return colors[role?.toLowerCase()] || colors.default;
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: 'bg-purple-100 text-purple-800 border-purple-200',
      manager: 'bg-blue-100 text-blue-800 border-blue-200',
      leader: 'bg-green-100 text-green-800 border-green-200',
      developer: 'bg-orange-100 text-orange-800 border-orange-200',
      designer: 'bg-pink-100 text-pink-800 border-pink-200',
      default: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[role?.toLowerCase()] || colors.default;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-white">
      {/* Header Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-white/10"></div>
        <div className="relative px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-7xl mx-auto"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Team Directory
              </h1>
            </div>
            <p className="text-gray-600 text-lg">Discover and connect with your team members</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-12">
        {/* Search Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-gray-700 placeholder-gray-500"
            />
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full"
            />
          </div>
        ) : (
          /* Users Grid */
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filtered.map((user) => (
              <motion.div
                key={user.id}
                variants={cardVariants}
                whileHover="hover"
                className="group cursor-pointer"
                onClick={() => fetchUserDetails(user.id)}
              >
                <div className="relative bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg border border-white/20 overflow-hidden hover:shadow-2xl transition-all duration-500">
                  {/* Card Header with Gradient */}
                  <div className={`h-24 bg-gradient-to-r ${getRoleColor(user.role)} relative`}>
                    <div className="absolute inset-0 bg-white/10"></div>
                    <div className="absolute top-4 right-4">
                      <Sparkles className="w-5 h-5 text-white/80" />
                    </div>
                  </div>
                  
                  {/* Avatar */}
                  <div className="relative -mt-12 flex justify-center">
                    <div className="relative">
                      <motion.img
                        whileHover={{ scale: 1.1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        src={user.image || '/default-avatar.png'}
                        alt="avatar"
                        className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg object-cover"
                      />
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 pt-4">
                    <div className="text-center mb-4">
                      <h3 className="text-xl font-bold text-gray-800 mb-1">
                        {user.first_name} {user.last_name}
                      </h3>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getRoleBadgeColor(user.role)}`}>
                        <Briefcase className="w-3 h-3 mr-1" />
                        {user.role}
                      </span>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Empty State */}
        {!isLoading && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Users className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No users found</h3>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </motion.div>
        )}
      </div>

      {/* Enhanced Modal */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedUser(null)}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative"
              initial={{ scale: 0.7, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.7, opacity: 0, y: 50 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className={`relative h-32 bg-gradient-to-r ${getRoleColor(selectedUser.user.role)} rounded-t-3xl`}>
                <div className="absolute inset-0 bg-white/10"></div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-all duration-300"
                  onClick={() => setSelectedUser(null)}
                >
                  <X size={20} />
                </motion.button>
                
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-2xl font-bold text-white mb-1">User Profile</h3>
                  <p className="text-white/80">Detailed information and projects</p>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-8">
                {/* User Info Section */}
                <div className="mb-8">
                  <div className="flex items-center gap-4 mb-6">
                    <img
                      src={selectedUser.user.image || '/default-avatar.png'}
                      alt="avatar"
                      className="w-20 h-20 rounded-2xl border-4 border-gray-100 shadow-lg object-cover"
                    />
                    <div>
                      <h4 className="text-2xl font-bold text-gray-800 mb-1">
                        {selectedUser.user.first_name} {selectedUser.user.last_name}
                      </h4>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadgeColor(selectedUser.user.role)}`}>
                        <Briefcase className="w-4 h-4 mr-1" />
                        {selectedUser.user.role}
                      </span>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="flex items-center gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100"
                    >
                      <div className="p-2 bg-blue-500 rounded-xl">
                        <Mail className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-semibold text-gray-800">{selectedUser.user.email}</p>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="flex items-center gap-3 p-4 bg-green-50 rounded-2xl border border-green-100"
                    >
                      <div className="p-2 bg-green-500 rounded-xl">
                        <Phone className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-semibold text-gray-800">{selectedUser.user.mobile_number}</p>
                      </div>
                    </motion.div>
                  </div>
                </div>

                {/* Projects Section */}
                <div className="border-t border-gray-100 pt-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-500 rounded-xl">
                      <FolderOpen className="w-5 h-5 text-white" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-800">
                      Projects ({selectedUser.project_stats.total_projects})
                    </h4>
                  </div>

                  {selectedUser.projects.length > 0 ? (
                    <div className="space-y-3">
                      {selectedUser.projects.map((project, index) => (
                        <motion.div
                          key={project.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-gray-100 transition-colors duration-300"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                              <span className="text-white font-bold text-sm">
                                {project.project_name.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <h5 className="font-semibold text-gray-800">{project.project_name}</h5>
                              <p className="text-sm text-gray-600">Project ID: {project.id}</p>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                            project.status === 'active' ? 'bg-green-100 text-green-800' :
                            project.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {project.status}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <FolderOpen className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500">No projects assigned yet</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserDetails;