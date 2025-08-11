import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ProjectManagement = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState({});
  const [loading, setLoading] = useState(true);
  const [hoveredCard, setHoveredCard] = useState(null);
  const token = localStorage.getItem('token');

  // Fetch projects assigned to this team leader
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsRes, usersRes] = await Promise.all([
          axios.get('http://localhost:8000/api/auth/teamleader/assigned-projects/', {
            headers: { Authorization: `Token ${token}` },
          }),
          axios.get('http://localhost:8000/api/auth/teamleader/users/', {
            headers: { Authorization: `Token ${token}` },
          }),
        ]);
        setProjects(projectsRes.data);
        setUsers(usersRes.data.filter(u => u.role === 'user' && u.is_active));
        setLoading(false);
      } catch (error) {
        console.error('Error:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handleAssign = async (projectId) => {
    const userId = selectedUser[projectId];
    if (!userId) {
      toast.warning('Select a user to assign the project');
      return;
    }

    try {
      await axios.post(
        'http://localhost:8000/api/auth/teamleader/assign-to-user/',
        {
          user: userId,
          project: projectId,
        },
        {
          headers: { Authorization: `Token ${token}` },
        }
      );
      toast.success('Project assigned to user successfully!');
    } catch (error) {
      toast.error('Failed to assign project.');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 60,
      scale: 0.8,
      rotateX: -15
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      rotateX: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 20,
        mass: 0.8
      }
    }
  };

  const floatingElements = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    size: Math.random() * 100 + 50,
    x: Math.random() * 100,
    y: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 3 + Math.random() * 4
  }));

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
      {[...Array(6)].map((_, i) => (
        <motion.div 
          key={i} 
          className="bg-white rounded-3xl p-6 shadow-xl border border-blue-100 overflow-hidden relative"
          animate={{
            background: [
              "linear-gradient(90deg, rgba(59,130,246,0.05) 0%, rgba(147,197,253,0.05) 100%)",
              "linear-gradient(90deg, rgba(147,197,253,0.05) 0%, rgba(59,130,246,0.05) 100%)"
            ]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "reverse"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-100/20 to-transparent translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
          <div className="h-48 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl mb-6 animate-pulse"></div>
          <div className="h-6 bg-blue-100 rounded-lg mb-4 animate-pulse"></div>
          <div className="h-4 bg-blue-50 rounded mb-3 animate-pulse"></div>
          <div className="h-10 bg-blue-100 rounded-lg mb-3 animate-pulse"></div>
          <div className="h-12 bg-blue-200 rounded-lg animate-pulse"></div>
        </motion.div>
      ))}
    </div>
  );

  const ParticleField = () => (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {floatingElements.map((el) => (
        <motion.div
          key={el.id}
          className="absolute w-2 h-2 bg-blue-400/10 rounded-full"
          style={{
            left: `${el.x}%`,
            top: `${el.y}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 15, -15, 0],
            scale: [1, 1.2, 0.8, 1],
            opacity: [0.3, 0.8, 0.3]
          }}
          transition={{
            duration: el.duration,
            repeat: Infinity,
            delay: el.delay,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <ParticleField />
      
      {/* Gradient Overlays */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-blue-100/20 pointer-events-none"></div>
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1)_0%,transparent_50%)] pointer-events-none"></div>
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(147,197,253,0.08)_0%,transparent_50%)] pointer-events-none"></div>

      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        toastClassName="backdrop-blur-xl bg-white/95 border border-blue-200 shadow-2xl"
      />
      
      {/* Header Section */}
      <motion.div 
        className="relative overflow-hidden"
        initial={{ opacity: 0, y: -100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        {/* Animated Header Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-blue-500/10 to-blue-700/5"></div>
        <motion.div 
          className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(59,130,246,0.05)_50%,transparent_75%)]"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            repeatType: "reverse"
          }}
        />
        
        {/* Floating geometric shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute top-10 left-10 w-32 h-32 border-2 border-blue-300/20 rounded-full"
            animate={{
              rotate: 360,
              scale: [1, 1.1, 1]
            }}
            transition={{
              rotate: { duration: 20, repeat: Infinity, ease: "linear" },
              scale: { duration: 4, repeat: Infinity }
            }}
          />
          <motion.div 
            className="absolute top-20 right-20 w-24 h-24 border-2 border-blue-400/30 rotate-45"
            animate={{
              rotate: 405,
              y: [0, -20, 0]
            }}
            transition={{
              rotate: { duration: 15, repeat: Infinity, ease: "linear" },
              y: { duration: 3, repeat: Infinity }
            }}
          />
          <motion.div 
            className="absolute bottom-10 left-1/3 w-20 h-20 bg-blue-200/20 rounded-2xl"
            animate={{
              rotate: [0, 180, 360],
              scale: [1, 0.8, 1]
            }}
            transition={{
              duration: 6,
              repeat: Infinity
            }}
          />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-center"
          >
            <motion.h1 
              className="text-6xl md:text-7xl font-black bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 bg-clip-text text-transparent mb-6 tracking-tight"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%"]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              Project Hub
            </motion.h1>
            <motion.p 
              className="text-xl text-gray-600 font-medium max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Seamlessly manage and assign projects to your team members with our intuitive dashboard
            </motion.p>
            
            {/* Enhanced Stats Cards */}
            <motion.div 
              className="flex flex-wrap justify-center gap-8 mt-16"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <motion.div 
                className="group bg-white/80 backdrop-blur-xl rounded-3xl px-8 py-6 shadow-2xl border border-blue-200/50 hover:border-blue-400/50 transition-all duration-500"
                whileHover={{ 
                  scale: 1.05,
                  y: -5,
                  boxShadow: "0 25px 50px -12px rgba(59, 130, 246, 0.25)"
                }}
                animate={{
                  boxShadow: [
                    "0 10px 30px -5px rgba(59, 130, 246, 0.1)",
                    "0 15px 40px -5px rgba(59, 130, 246, 0.2)",
                    "0 10px 30px -5px rgba(59, 130, 246, 0.1)"
                  ]
                }}
                transition={{
                  boxShadow: { duration: 3, repeat: Infinity }
                }}
              >
                <div className="text-4xl font-black text-blue-600 group-hover:text-blue-700 transition-colors">
                  {projects.length}
                </div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Projects</div>
              </motion.div>
              
              <motion.div 
                className="group bg-white/80 backdrop-blur-xl rounded-3xl px-8 py-6 shadow-2xl border border-blue-200/50 hover:border-blue-400/50 transition-all duration-500"
                whileHover={{ 
                  scale: 1.05,
                  y: -5,
                  boxShadow: "0 25px 50px -12px rgba(59, 130, 246, 0.25)"
                }}
                animate={{
                  boxShadow: [
                    "0 10px 30px -5px rgba(59, 130, 246, 0.1)",
                    "0 15px 40px -5px rgba(59, 130, 246, 0.2)",
                    "0 10px 30px -5px rgba(59, 130, 246, 0.1)"
                  ]
                }}
                transition={{
                  boxShadow: { duration: 3, repeat: Infinity, delay: 1 }
                }}
              >
                <div className="text-4xl font-black text-blue-600 group-hover:text-blue-700 transition-colors">
                  {users.length}
                </div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Team Members</div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
        
        {/* Animated wave separator */}
        <div className="absolute bottom-0 left-0 w-full">
          <motion.svg 
            viewBox="0 0 1440 120" 
            className="w-full h-[80px] fill-white"
            animate={{
              d: [
                "M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,64C960,75,1056,85,1152,80C1248,75,1344,53,1392,42.7L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z",
                "M0,96L48,90.7C96,85,192,75,288,80C384,85,480,107,576,112C672,117,768,107,864,96C960,85,1056,75,1152,80C1248,85,1344,107,1392,117.3L1440,128L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
              ]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          >
            <path d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,64C960,75,1056,85,1152,80C1248,75,1344,53,1392,42.7L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"></path>
          </motion.svg>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="relative max-w-7xl mx-auto px-6 py-16">
        <AnimatePresence>
          {loading ? (
            <LoadingSkeleton />
          ) : projects.length === 0 ? (
            <motion.div 
              className="text-center py-20"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div 
                className="bg-white rounded-[2rem] shadow-2xl p-12 max-w-md mx-auto border border-blue-100 relative overflow-hidden"
                animate={{
                  boxShadow: [
                    "0 25px 50px -12px rgba(59, 130, 246, 0.1)",
                    "0 35px 60px -12px rgba(59, 130, 246, 0.2)",
                    "0 25px 50px -12px rgba(59, 130, 246, 0.1)"
                  ]
                }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent"></div>
                <motion.div 
                  className="relative w-32 h-32 bg-gradient-to-br from-blue-100 to-blue-200 rounded-3xl flex items-center justify-center mx-auto mb-8"
                  animate={{
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity
                  }}
                >
                  <svg className="w-16 h-16 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                </motion.div>
                <h3 className="text-3xl font-bold text-gray-800 mb-4">No Projects Yet</h3>
                <p className="text-gray-600 leading-relaxed">No projects have been assigned by the admin yet. Check back later for new assignments!</p>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {projects.map((proj, index) => (
                <motion.div
                  key={proj.id}
                  variants={cardVariants}
                  className="group bg-white rounded-[2rem] shadow-xl hover:shadow-2xl transition-all duration-700 overflow-hidden border border-blue-100/50 hover:border-blue-300/50 relative"
                  style={{ perspective: "1000px" }}
                  onHoverStart={() => setHoveredCard(proj.id)}
                  onHoverEnd={() => setHoveredCard(null)}
                  whileHover={{ 
                    y: -12,
                    rotateY: 2,
                    rotateX: 2,
                    boxShadow: "0 30px 60px -12px rgba(59, 130, 246, 0.3)",
                    transition: { type: "spring", stiffness: 300, damping: 25 }
                  }}
                  animate={hoveredCard === proj.id ? {
                    scale: 1.02,
                    transition: { duration: 0.3 }
                  } : {
                    scale: 1
                  }}
                >
                  {/* Animated background overlay */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-br from-blue-50/0 to-blue-100/0 group-hover:from-blue-50/30 group-hover:to-blue-100/20 transition-all duration-700"
                    initial={false}
                    animate={hoveredCard === proj.id ? {
                      opacity: 1
                    } : {
                      opacity: 0
                    }}
                  />

                  {/* Project Image */}
                  <div className="relative overflow-hidden">
                    {proj.project_image ? (
                      <motion.img
                        src={`http://localhost:8000${proj.project_image}`}
                        alt={proj.project_name}
                        className="w-full h-52 object-cover transition-all duration-700"
                        whileHover={{ scale: 1.08 }}
                        animate={hoveredCard === proj.id ? {
                          filter: "brightness(1.1) contrast(1.1)"
                        } : {
                          filter: "brightness(1) contrast(1)"
                        }}
                      />
                    ) : (
                      <div className="w-full h-52 bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 flex items-center justify-center relative overflow-hidden">
                        <motion.div 
                          className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-blue-600/20"
                          animate={{
                            opacity: [0.5, 0.8, 0.5]
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity
                          }}
                        />
                        <motion.svg 
                          className="w-20 h-20 text-blue-500 relative z-10" 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                          animate={{
                            scale: [1, 1.1, 1],
                            rotate: [0, 2, -2, 0]
                          }}
                          transition={{
                            duration: 4,
                            repeat: Infinity
                          }}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                        </motion.svg>
                        <div className="absolute bottom-3 right-3 text-xs text-blue-600 font-bold bg-white/90 px-3 py-1 rounded-full backdrop-blur-sm border border-blue-200">
                          No Image
                        </div>
                      </div>
                    )}
                    
                    {/* Shimmer overlay */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      animate={{
                        x: ["-100%", "100%"]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 3
                      }}
                    />
                  </div>

                  {/* Card Content */}
                  <div className="relative p-8 space-y-6">
                    {/* Project Title */}
                    <motion.h3 
                      className="text-2xl font-bold text-gray-800 group-hover:text-blue-700 transition-colors duration-500 line-clamp-2"
                      animate={hoveredCard === proj.id ? {
                        color: "#1d4ed8"
                      } : {
                        color: "#1f2937"
                      }}
                    >
                      {proj.project_name}
                    </motion.h3>

                    {/* Assigned By Info */}
                    <motion.div 
                      className="flex items-center space-x-3 text-sm"
                      whileHover={{ x: 5 }}
                    >
                      <motion.div 
                        className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center group-hover:from-blue-200 group-hover:to-blue-300 transition-all duration-500"
                        animate={hoveredCard === proj.id ? {
                          rotate: 360,
                          scale: 1.1
                        } : {
                          rotate: 0,
                          scale: 1
                        }}
                        transition={{ duration: 0.5 }}
                      >
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                      </motion.div>
                      <div>
                        <span className="font-semibold text-gray-500 text-xs uppercase tracking-wider">Assigned by</span>
                        <p className="font-bold text-gray-800 text-base">{proj.assigned_by_name}</p>
                      </div>
                    </motion.div>

                    {/* Assignment Section */}
                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider">
                        Assign to Team Member
                      </label>
                      
                      <motion.select
                        onChange={(e) => setSelectedUser({ ...selectedUser, [proj.id]: e.target.value })}
                        className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200/50 transition-all duration-300 bg-gray-50/50 hover:bg-white text-gray-700 font-medium backdrop-blur-sm"
                        defaultValue=""
                        whileFocus={{ 
                          scale: 1.02,
                          boxShadow: "0 10px 25px -5px rgba(59, 130, 246, 0.2)"
                        }}
                      >
                        <option value="" disabled>
                          Choose a team member...
                        </option>
                        {users.map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.first_name} ({user.username})
                          </option>
                        ))}
                      </motion.select>

                      <motion.button
                        onClick={() => handleAssign(proj.id)}
                        className="w-full bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 hover:from-blue-700 hover:via-blue-800 hover:to-blue-900 text-white font-bold px-8 py-4 rounded-2xl transition-all duration-500 transform shadow-xl hover:shadow-2xl relative overflow-hidden group"
                        whileHover={{ 
                          scale: 1.02,
                          boxShadow: "0 20px 40px -10px rgba(59, 130, 246, 0.4)"
                        }}
                        whileTap={{ scale: 0.98 }}
                        animate={{
                          backgroundPosition: ["0% 50%", "100% 50%"]
                        }}
                        transition={{
                          backgroundPosition: {
                            duration: 3,
                            repeat: Infinity,
                            repeatType: "reverse"
                          }
                        }}
                      >
                        <motion.div 
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                          animate={{
                            x: ["-100%", "100%"]
                          }}
                          transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            repeatDelay: 2
                          }}
                        />
                        <span className="flex items-center justify-center space-x-3 relative z-10">
                          <motion.svg 
                            className="w-5 h-5" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                            animate={{
                              rotate: [0, 180, 360]
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: "linear"
                            }}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
                          </motion.svg>
                          <span>Assign Project</span>
                        </span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Animated bottom accent */}
                  <motion.div 
                    className="h-2 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700"
                    initial={{ scaleX: 0 }}
                    animate={hoveredCard === proj.id ? { scaleX: 1 } : { scaleX: 0 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                    style={{ originX: 0 }}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ProjectManagement;