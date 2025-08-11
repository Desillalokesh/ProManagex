import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mail, Inbox, Trash2, User, Clock, CheckCircle } from "lucide-react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useRef } from "react";

const API = "http://localhost:8000/api/auth"; // Adjust this if deployed

const MailPage = () => {
  const [users, setUsers] = useState([]);
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [inbox, setInbox] = useState([]);
  const [sent, setSent] = useState([]);
  const [activeTab, setActiveTab] = useState("compose");

  const token = localStorage.getItem("token");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');


  const authHeader = {
    headers: {
      Authorization: `Token ${token}`,
    },
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API}/users/`, authHeader);
      setUsers(res.data);
    } catch (error) {
      toast.error("Failed to load users.");
    }
  };

  // Fetch inbox
  const fetchInbox = async () => {
    try {
      const res = await axios.get(`${API}/mail/inbox/`, authHeader);
      setInbox(res.data);
    } catch (error) {
      toast.error("Failed to load inbox.");
    }
  };

  // Fetch sent mails
  const fetchSent = async () => {
    try {
      const res = await axios.get(`${API}/mail/sent/`, authHeader);
      setSent(res.data);
    } catch (error) {
      toast.error("Failed to load sent mails.");
    }
  };

  const handleSend = async () => {
    if (!subject || !message || selectedRecipients.length === 0) {
      toast.warn("Please fill all fields.");
      return;
    }

    try {
      const res = await axios.post(
        `${API}/mail/send/`,
        {
          recipients: selectedRecipients,
          subject,
          message,
        },
        authHeader
      );
      toast.success(res.data.message);
      setSelectedRecipients([]);
      setSubject("");
      setMessage("");
      fetchSent();
    } catch (err) {
      toast.error(
        err.response?.data?.error || "Failed to send mail."
      );
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/mail/${id}/delete/`, authHeader);
      toast.success("Mail deleted");
      fetchInbox();
      fetchSent();
    } catch {
      toast.error("Failed to delete mail.");
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.patch(`${API}/mail/${id}/read/`, {}, authHeader);
      fetchInbox();
    } catch {
      toast.error("Failed to mark mail as read.");
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchInbox();
    fetchSent();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 }
    }
  };

  const mailVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.3 }
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      transition: { duration: 0.2 }
    }
  };
  useEffect(() => {
  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsDropdownOpen(false);
    }
  };
  document.addEventListener("mousedown", handleClickOutside);
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);


  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-white">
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
      />
      
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-7xl mx-auto p-6"
      >
        {/* Header */}
        <motion.div 
          variants={itemVariants}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Mail Center
          </h1>
          <p className="text-gray-600 mt-2">Manage your communications with ease</p>
        </motion.div>

        {/* Navigation Tabs */}
        <motion.div 
          variants={itemVariants}
          className="flex justify-center mb-8"
        >
          <div className="flex bg-white rounded-full p-1 shadow-lg border border-gray-200">
            {[
              { id: "compose", label: "Compose", icon: Send },
              { id: "inbox", label: "Inbox", icon: Inbox },
              { id: "sent", label: "Sent", icon: Mail }
            ].map(({ id, label, icon: Icon }) => (
              <motion.button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                  activeTab === id
                    ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md"
                    : "text-gray-600 hover:text-blue-600"
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon size={18} className="mr-2" />
                {label}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeTab === "compose" && (
            <motion.div
              key="compose"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6">
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <Send className="mr-3" size={24} />
                    Compose New Message
                  </h2>
                </div>
                
                <div className="p-8 space-y-6">
                  {/* Recipients */}
                  <motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.1 }}
>
  <label className="block text-gray-700 font-semibold mb-3 flex items-center">
    <User className="mr-2" size={18} />
    Recipients
  </label>

  <div ref={dropdownRef} className="relative">
    <button
      type="button"
      onClick={() => setIsDropdownOpen((prev) => !prev)}
      className="w-full p-4 border-2 border-gray-200 rounded-xl bg-gray-50 hover:bg-white text-left flex justify-between items-center"
    >
      <span className="truncate">
        {selectedRecipients.length > 0
          ? users
              .filter((u) => selectedRecipients.includes(u.id))
              .map((u) => u.first_name || u.username)
              .join(", ")
          : "Select recipients..."}
      </span>
      {isDropdownOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
    </button>

    {isDropdownOpen && (
      <div className="absolute mt-2 w-full z-50 max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg">
        {users.map((user) => (
          <label
            key={user.id}
            className="flex items-center px-4 py-2 hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedRecipients.includes(user.id)}
              onChange={() => {
                setSelectedRecipients((prev) =>
                  prev.includes(user.id)
                    ? prev.filter((id) => id !== user.id)
                    : [...prev, user.id]
                );
              }}
              className="mr-2 accent-blue-500"
            />
            <span>
              {user.first_name || user.username} ({user.role})
            </span>
          </label>
        ))}
      </div>
    )}
  </div>
</motion.div>


                  {/* Subject */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label className="block text-gray-700 font-semibold mb-3">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-gray-50 hover:bg-white"
                      placeholder="Enter email subject..."
                    />
                  </motion.div>

                  {/* Message */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <label className="block text-gray-700 font-semibold mb-3">
                      Message
                    </label>
                    <textarea
                      rows="6"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-gray-50 hover:bg-white resize-none"
                      placeholder="Type your message here..."
                    />
                  </motion.div>

                  {/* Send Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex justify-end"
                  >
                    <motion.button
                      onClick={handleSend}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center"
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Send className="mr-2" size={20} />
                      Send Message
                    </motion.button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "inbox" && (
            <motion.div
              key="inbox"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="max-w-5xl mx-auto"
            >
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6">
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <Inbox className="mr-3" size={24} />
                    Inbox ({inbox.length})
                  </h2>
                </div>
                
                <div className="p-6">
                  {inbox.length === 0 ? (
                    <div className="text-center py-12">
                      <Inbox size={48} className="mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-500 text-lg">No messages in your inbox</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <AnimatePresence>
                        {inbox.map((mail) => (
                          <motion.div
                            key={mail.id}
                            variants={mailVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            layout
                            className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                              mail.is_read 
                                ? "bg-gray-50 border-gray-200 hover:border-gray-300" 
                                : "bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 hover:border-blue-300 shadow-md"
                            }`}
                            onClick={() => !mail.is_read && markAsRead(mail.id)}
                            whileHover={{ scale: 1.02, y: -2 }}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center mb-2">
                                  <h3 className="font-bold text-lg text-gray-800 mr-3">
                                    {mail.subject}
                                  </h3>
                                  {!mail.is_read && (
                                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                      New
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center text-sm text-gray-600 mb-3">
                                  <User size={16} className="mr-2" />
                                  <span className="font-medium">
                                    {mail.sender_full_name} ({mail.sender_role})
                                  </span>
                                  <Clock size={16} className="ml-4 mr-2" />
                                  <span>{mail.formatted_date}</span>
                                </div>
                                <p className="text-gray-700 leading-relaxed">
                                  {mail.message}
                                </p>
                              </div>
                              <motion.button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(mail.id);
                                }}
                                className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                              >
                                <Trash2 size={18} />
                              </motion.button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "sent" && (
            <motion.div
              key="sent"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="max-w-5xl mx-auto"
            >
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6">
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <Mail className="mr-3" size={24} />
                    Sent Messages ({sent.length})
                  </h2>
                </div>
                
                <div className="p-6">
                  {sent.length === 0 ? (
                    <div className="text-center py-12">
                      <Mail size={48} className="mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-500 text-lg">No sent messages</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <AnimatePresence>
                        {sent.map((mail) => (
                          <motion.div
                            key={mail.id}
                            variants={mailVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            layout
                            className="p-6 rounded-xl border-2 border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50 hover:border-purple-300 transition-all duration-300"
                            whileHover={{ scale: 1.02, y: -2 }}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center mb-2">
                                  <h3 className="font-bold text-lg text-gray-800 mr-3">
                                    {mail.subject}
                                  </h3>
                                  <CheckCircle size={16} className="text-green-500" />
                                </div>
                                <div className="flex items-center text-sm text-gray-600 mb-3">
                                  <User size={16} className="mr-2" />
                                  <span className="font-medium">
                                    To: {mail.recipient_full_name} ({mail.recipient_role})
                                  </span>
                                  <Clock size={16} className="ml-4 mr-2" />
                                  <span>{mail.formatted_date}</span>
                                </div>
                                <p className="text-gray-700 leading-relaxed">
                                  {mail.message}
                                </p>
                              </div>
                              <motion.button
                                onClick={() => handleDelete(mail.id)}
                                className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                              >
                                <Trash2 size={18} />
                              </motion.button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default MailPage;