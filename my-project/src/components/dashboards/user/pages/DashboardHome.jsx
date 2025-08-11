import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FolderOpen, 
  Clock, 
  Play, 
  CheckCircle, 
  Edit3, 
  X, 
  Save,
  Calendar,
  User,
  Eye,
  AlertCircle,
  Sparkles,
  TrendingUp,
  Zap
} from 'lucide-react';

const ProjectDashboard = () => {
  const [stats, setStats] = useState({
    total_projects: 0,
    pending_projects: 0,
    in_progress_projects: 0,
    completed_projects: 0
  });
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    status: '',
    overview: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Get auth token from localStorage
  const getAuthToken = () => {
    const token = localStorage.getItem('authToken') || localStorage.getItem('token');
    return token;
  };

  // API Base URL - adjust this to match your Django server
  const API_BASE = 'http://localhost:8000/api/auth';

  // Create headers with authentication
  const getHeaders = () => {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }
    return {
      'Authorization': `Token ${token}`,
      'Content-Type': 'application/json',
    };
  };

  // Handle API errors
  const handleApiError = (error, context) => {
    console.error(`Error ${context}:`, error);
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      setError('Authentication failed. Please login again.');
      // Optionally redirect to login
      // window.location.href = '/login';
    } else {
      setError(`Failed to ${context}. Please try again.`);
    }
  };

  // Fetch project statistics
  const fetchStats = async () => {
    try {
      const headers = getHeaders();
      const response = await fetch(`${API_BASE}/project-dashboard/stats/`, {
        method: 'GET',
        headers: headers,
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setStats(data);
      setError(null);
    } catch (error) {
      handleApiError(error, 'fetching statistics');
    }
  };

  // Fetch project assignments
  const fetchProjects = async () => {
    try {
      const headers = getHeaders();
      const response = await fetch(`${API_BASE}/project-assignments/`, {
        method: 'GET',
        headers: headers,
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setProjects(data);
      setError(null);
    } catch (error) {
      handleApiError(error, 'fetching projects');
    } finally {
      setLoading(false);
    }
  };

  // Update project assignment
  const updateProject = async (assignmentId, updateData) => {
    setSaving(true);
    try {
      const headers = getHeaders();
      const response = await fetch(`${API_BASE}/project-assignments/${assignmentId}/`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify(updateData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      // Update local state
      setProjects(projects.map(project => 
        project.id === assignmentId 
          ? { ...project, ...updateData }
          : project
      ));
      
      // Refresh stats to reflect changes
      await fetchStats();
      
      setIsModalOpen(false);
      setSelectedProject(null);
      setError(null);
      
    } catch (error) {
      handleApiError(error, 'updating project');
    } finally {
      setSaving(false);
    }
  };

  // Check authentication on component mount
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setError('No authentication token found. Please login.');
      setLoading(false);
      return;
    }

    // Fetch data
    const loadData = async () => {
      await Promise.all([fetchStats(), fetchProjects()]);
    };
    
    loadData();
  }, []);

  // Status card data with advanced styling
  const statusCards = [
    {
      title: 'Total Projects',
      value: stats.total_projects,
      icon: FolderOpen,
      color: 'from-blue-600 to-blue-700',
      bgGradient: 'from-blue-50/50 via-white to-blue-50/30',
      borderColor: 'border-blue-200/50',
      shadowColor: 'shadow-blue-100/50',
      iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600'
    },
    {
      title: 'Pending',
      value: stats.pending_projects,
      icon: Clock,
      color: 'from-amber-500 to-orange-500',
      bgGradient: 'from-amber-50/50 via-white to-orange-50/30',
      borderColor: 'border-amber-200/50',
      shadowColor: 'shadow-amber-100/50',
      iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500'
    },
    {
      title: 'In Progress',
      value: stats.in_progress_projects,
      icon: Zap,
      color: 'from-purple-500 to-indigo-600',
      bgGradient: 'from-purple-50/50 via-white to-indigo-50/30',
      borderColor: 'border-purple-200/50',
      shadowColor: 'shadow-purple-100/50',
      iconBg: 'bg-gradient-to-br from-purple-500 to-indigo-600'
    },
    {
      title: 'Completed',
      value: stats.completed_projects,
      icon: CheckCircle,
      color: 'from-emerald-500 to-teal-600',
      bgGradient: 'from-emerald-50/50 via-white to-teal-50/30',
      borderColor: 'border-emerald-200/50',
      shadowColor: 'shadow-emerald-100/50',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600'
    }
  ];

  // Get status color and display text
  const getStatusInfo = (status) => {
    switch (status) {
      case 'pending': 
        return { 
          color: 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-800 border border-amber-200 shadow-sm', 
          text: 'Pending',
          dot: 'bg-amber-400'
        };
      case 'in_progress': 
        return { 
          color: 'bg-gradient-to-r from-purple-50 to-indigo-50 text-purple-800 border border-purple-200 shadow-sm', 
          text: 'In Progress',
          dot: 'bg-purple-400'
        };
      case 'success': 
        return { 
          color: 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-800 border border-emerald-200 shadow-sm', 
          text: 'Completed',
          dot: 'bg-emerald-400'
        };
      default: 
        return { 
          color: 'bg-gradient-to-r from-gray-50 to-slate-50 text-gray-800 border border-gray-200 shadow-sm', 
          text: status,
          dot: 'bg-gray-400'
        };
    }
  };

  // Handle project click
  const handleProjectClick = (project) => {
    setSelectedProject(project);
    setEditData({
      status: project.status,
      overview: project.overview || ''
    });
    setIsModalOpen(true);
  };

  // Handle save changes
  const handleSave = () => {
    if (selectedProject) {
      updateProject(selectedProject.id, editData);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  // Advanced animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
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

  const cardHoverVariants = {
    hover: {
      scale: 1.02,
      y: -4,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  // Error component
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-white flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-8 max-w-md w-full text-center"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          </motion.div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Try Again
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // Loading component
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-white flex items-center justify-center">
        <motion.div
          className="relative"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            animate={{ 
              rotate: 360,
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              rotate: { duration: 1, repeat: Infinity, ease: "linear" },
              scale: { duration: 2, repeat: Infinity }
            }}
            className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full"
          />
          <motion.div
            animate={{ scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-blue-400 rounded-full"
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-white">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            x: [0, 100, 0],
            y: [0, -100, 0],
            rotate: [0, 180, 360]
          }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-10 -right-10 w-40 h-40 bg-blue-100/30 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            x: [0, -100, 0],
            y: [0, 100, 0],
            rotate: [360, 180, 0]
          }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute -bottom-10 -left-10 w-60 h-60 bg-indigo-100/20 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Enhanced Header */}
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="mb-12 text-center"
          >
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="inline-block mb-4"
            >
              <Sparkles className="w-8 h-8 text-blue-600 mx-auto" />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent mb-3">
              Project Dashboard
            </h1>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Track and manage your assigned projects with style and precision
            </p>
          </motion.div>

          {/* Enhanced Stats Cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
          >
            {statusCards.map((card, index) => (
              <motion.div
                key={card.title}
                variants={itemVariants}
                whileHover={cardHoverVariants.hover}
                className={`relative overflow-hidden bg-gradient-to-br ${card.bgGradient} rounded-2xl p-6 shadow-xl ${card.shadowColor} border ${card.borderColor} backdrop-blur-sm`}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                      <motion.p 
                        className="text-3xl font-bold text-gray-900"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: index * 0.1 + 0.5, type: "spring" }}
                      >
                        {card.value}
                      </motion.p>
                    </div>
                    <motion.div 
                      className={`${card.iconBg} p-4 rounded-2xl shadow-lg`}
                      whileHover={{ rotate: 12, scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      <card.icon className="w-6 h-6 text-white" />
                    </motion.div>
                  </div>
                  <motion.div
                    className="h-1 bg-gradient-to-r from-transparent via-blue-200 to-transparent rounded-full"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: index * 0.1 + 0.7 }}
                  />
                </div>
                
                {/* Card background decoration */}
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-blue-200/20 rounded-full blur-xl" />
              </motion.div>
            ))}
          </motion.div>

          {/* Enhanced Projects Table */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, type: "spring" }}
            className="relative bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden"
          >
            {/* Table Header */}
            <div className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 px-8 py-6 border-b border-blue-100/50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">My Projects</h2>
                  <p className="text-gray-600">Manage your project assignments</p>
                </div>
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg"
                >
                  <TrendingUp className="w-6 h-6 text-white" />
                </motion.div>
              </div>
            </div>
            
            {projects.length === 0 ? (
              <motion.div 
                className="p-16 text-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <FolderOpen className="w-20 h-20 text-blue-300 mx-auto mb-6" />
                </motion.div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">No Projects Yet</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  Your project assignments will appear here once they're created. Stay tuned for exciting opportunities!
                </p>
              </motion.div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-slate-50/50 to-blue-50/50">
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                        Project
                      </th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                        Assigned By
                      </th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                        Date Assigned
                      </th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100/50">
                    {projects.map((project, index) => {
                      const statusInfo = getStatusInfo(project.status);
                      return (
                        <motion.tr
                          key={project.id}
                          initial={{ opacity: 0, x: -30 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 + 0.1 }}
                          whileHover={{ 
                            backgroundColor: "rgba(59, 130, 246, 0.03)",
                            scale: 1.005
                          }}
                          className="transition-all duration-300 hover:shadow-sm"
                        >
                          <td className="px-8 py-6">
                            <div className="flex items-center">
                              {project.project_image && (
                                <motion.img 
                                  className="h-12 w-12 rounded-xl object-cover mr-4 shadow-md border-2 border-white" 
                                  src={project.project_image} 
                                  alt={project.project_name}
                                  whileHover={{ scale: 1.1, rotate: 5 }}
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                  }}
                                />
                              )}
                              <div>
                                <div className="text-sm font-semibold text-gray-900 mb-1">
                                  {project.project_name}
                                </div>
                                <div className="text-sm text-gray-500 max-w-xs line-clamp-2">
                                  {project.project_description}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: index * 0.05 + 0.3 }}
                              className="flex items-center"
                            >
                              <div className={`w-2 h-2 rounded-full ${statusInfo.dot} mr-2`} />
                              <span className={`inline-flex px-3 py-1.5 text-xs font-semibold rounded-full ${statusInfo.color}`}>
                                {statusInfo.text}
                              </span>
                            </motion.div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center">
                              <div className="p-2 bg-blue-50 rounded-lg mr-3">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="text-sm font-medium text-gray-900">{project.assigned_by_name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center">
                              <div className="p-2 bg-purple-50 rounded-lg mr-3">
                                <Calendar className="w-4 h-4 text-purple-600" />
                              </div>
                              <span className="text-sm text-gray-900">
                                {formatDate(project.assigned_at)}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <motion.button
                              whileHover={{ scale: 1.05, rotate: 2 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleProjectClick(project)}
                              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </motion.button>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Enhanced Modal */}
      <AnimatePresence>
        {isModalOpen && selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8">
                {/* Enhanced Modal Header */}
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center">
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg mr-4"
                    >
                      <Edit3 className="w-6 h-6 text-white" />
                    </motion.div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">Project Details</h3>
                      <p className="text-gray-600">Update your project status and overview</p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors bg-gray-100 rounded-full hover:bg-gray-200"
                  >
                    <X className="w-6 h-6" />
                  </motion.button>
                </div>

                {/* Enhanced Project Info */}
                <motion.div 
                  className="mb-8 p-6 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-2xl border border-blue-100/50"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="flex items-start space-x-6">
                    {selectedProject.project_image && (
                      <motion.img 
                        className="h-20 w-20 rounded-2xl object-cover shadow-lg border-4 border-white" 
                        src={selectedProject.project_image} 
                        alt={selectedProject.project_name}
                        whileHover={{ scale: 1.05, rotate: 3 }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="text-xl font-bold text-gray-900 mb-3">
                        {selectedProject.project_name}
                      </h4>
                      <p className="text-gray-600 text-sm mb-3 leading-relaxed">
                        {selectedProject.project_description}
                      </p>
                      <div className="flex items-center text-xs text-gray-500 space-x-4">
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          {selectedProject.assigned_by_name}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {formatDate(selectedProject.assigned_at)}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Enhanced Edit Form */}
                <motion.div 
                  className="space-y-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Project Status
                    </label>
                    <motion.select
                      value={editData.status}
                      onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                      whileFocus={{ scale: 1.02 }}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm shadow-sm"
                    >
                      <option value="pending">🕐 Pending</option>
                      <option value="in_progress">⚡ In Progress</option>
                      <option value="success">✅ Completed</option>
                    </motion.select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Project Overview & Notes
                    </label>
                    <motion.textarea
                      value={editData.overview}
                      onChange={(e) => setEditData({ ...editData, overview: e.target.value })}
                      rows={5}
                      whileFocus={{ scale: 1.01 }}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm shadow-sm resize-none"
                      placeholder="Share your progress, insights, and updates about this project..."
                    />
                  </div>
                </motion.div>

                {/* Enhanced Modal Actions */}
                <motion.div 
                  className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200/50"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all duration-200 shadow-sm"
                    disabled={saving}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: saving ? 1 : 1.02 }}
                    whileTap={{ scale: saving ? 1 : 0.98 }}
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-lg hover:shadow-xl"
                  >
                    {saving ? (
                      <>
                        <motion.div 
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <motion.div
                          whileHover={{ rotate: 15 }}
                          transition={{ type: "spring", stiffness: 400 }}
                        >
                          <Save className="w-4 h-4 mr-2" />
                        </motion.div>
                        <span>Save Changes</span>
                      </>
                    )}
                  </motion.button>
                </motion.div>
              </div>

              {/* Modal background decoration */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-400/10 to-blue-400/10 rounded-full blur-2xl pointer-events-none" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectDashboard;