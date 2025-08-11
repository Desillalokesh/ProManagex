import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { authService, apiService } from '../../../../services';
import { useAuth } from '../../../../hooks';

const AssignProjectToUser = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [assignedProjects, setAssignedProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const token = localStorage.getItem('token');

  const fetchProjects = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/auth/projects/', {
        headers: { Authorization: `Token ${token}` },
      });
      setProjects(res.data);
    } catch (err) {
      toast.error('Failed to fetch projects');
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/auth/manage-users/', {
        headers: { Authorization: `Token ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      toast.error('Failed to fetch users');
    }
  };

  const fetchAssignedProjects = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/auth/assigned-projects/', {
        headers: { Authorization: `Token ${token}` },
      });
      setAssignedProjects(res.data);
    } catch (err) {
      toast.error('Failed to load assigned projects');
    }
  };

  const handleAssign = async () => {
    if (!selectedUser || !selectedProject) {
      toast.warn('Select both user and project');
      return;
    }

    try {
      await axios.post(
        'http://localhost:8000/api/auth/assign-project/',
        {
          user: selectedUser,
          project: selectedProject,
        },
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      toast.success('Project assigned successfully!');
      setSelectedUser('');
      setSelectedProject('');
      fetchAssignedProjects();
    } catch (err) {
      console.error(err);
      toast.error('Assignment failed!');
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchUsers();
    fetchAssignedProjects();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 px-4 py-12">
      <ToastContainer 
        position="top-right" 
        autoClose={3000}
        className="mt-16"
        toastClassName="backdrop-blur-sm"
      />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-4">
            Project Assignment Hub
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Efficiently assign projects to team members and track assignments with our intuitive management system
          </p>
        </motion.div>

        {/* Assign Section */}
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-2xl border border-blue-200/50 mb-16 relative overflow-hidden"
        >
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-blue-600/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-300/10 to-blue-500/10 rounded-full blur-2xl"></div>
          
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex items-center mb-8"
            >
              <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-blue-700 rounded-full mr-4"></div>
              <h2 className="text-3xl font-bold text-gray-800">Assign New Project</h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="space-y-2"
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Select User or Team Leader
                </label>
                <select
                  className="w-full border-2 border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 p-4 rounded-xl bg-white/70 backdrop-blur-sm transition-all duration-300 text-gray-700 font-medium shadow-sm hover:shadow-md"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                >
                  <option value="" className="text-gray-500">Choose a team member...</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id} className="text-gray-700">
                      {user.first_name} ({user.role})
                    </option>
                  ))}
                </select>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="space-y-2"
              >
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Select Project
                </label>
                <select
                  className="w-full border-2 border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 p-4 rounded-xl bg-white/70 backdrop-blur-sm transition-all duration-300 text-gray-700 font-medium shadow-sm hover:shadow-md"
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                >
                  <option value="" className="text-gray-500">Choose a project...</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id} className="text-gray-700">
                      {project.name}
                    </option>
                  ))}
                </select>
              </motion.div>
            </div>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              whileHover={{ 
                scale: 1.02,
                boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)"
              }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={handleAssign}
              className="w-full md:w-auto px-12 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-1"
            >
              <span className="flex items-center justify-center space-x-2">
                <span>Assign Project</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                </svg>
              </span>
            </motion.button>
          </div>
        </motion.div>

        {/* Assigned Projects Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center"
          >
            <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-blue-700 rounded-full mr-4"></div>
            <h2 className="text-3xl font-bold text-gray-800">Active Assignments</h2>
            <div className="ml-auto bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">
              {assignedProjects.length} Projects
            </div>
          </motion.div>

          {assignedProjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Projects Assigned Yet</h3>
              <p className="text-gray-500">Start by assigning your first project above</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {assignedProjects.map((item, index) => (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  whileHover={{ 
                    scale: 1.05,
                    y: -8,
                    boxShadow: "0 25px 50px rgba(59, 130, 246, 0.15)"
                  }}
                  transition={{ duration: 0.3 }}
                  className="bg-white/90 backdrop-blur-sm border border-blue-100 rounded-2xl shadow-lg overflow-hidden hover:border-blue-300 transition-all duration-300 group"
                >
                  <div className="relative overflow-hidden">
                    {item.project_image ? (
                      <img
                        src={`http://localhost:8000${item.project_image}`}
                        alt={item.project_name}
                        className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="h-48 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-blue-600/20"></div>
                        <div className="relative z-10 text-center">
                          <svg className="w-16 h-16 text-blue-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                          </svg>
                          <span className="text-blue-500 font-semibold">No Image</span>
                        </div>
                      </div>
                    )}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-blue-600 border border-blue-200">
                      Active
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2 group-hover:text-blue-700 transition-colors duration-300">
                      {item.project_name}
                    </h3>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                      </svg>
                      <span className="text-sm">
                        <span className="text-gray-500">Assigned to:</span>
                        <span className="font-semibold text-gray-700 ml-1">{item.assigned_to}</span>
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AssignProjectToUser;