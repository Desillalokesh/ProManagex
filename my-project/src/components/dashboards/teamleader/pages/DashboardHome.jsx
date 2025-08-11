import React, { useEffect, useState } from 'react';
import { Camera, Edit3, Save, X, MapPin, Mail, Phone, User, Briefcase, Star, Plus } from 'lucide-react';
const API_BASE_URL = 'http://localhost:8000/api/auth';

const TeamLeaderProfile = () => {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch(`${API_BASE_URL}/teamleader/profile/`, {
      headers: { Authorization: `Token ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        setProfile(data);
        setFormData(data);
      })
      .catch(() => setError('Failed to fetch profile'));
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    const body = new FormData();
    const editableFields = ['email', 'phone', 'place', 'designation', 'skills', 'description'];
    editableFields.forEach(field => body.append(field, formData[field] || ''));
    if (formData.profile_image) body.append('profile_image', formData.profile_image);
    if (formData.background_image) body.append('background_image', formData.background_image);

    try {
      const res = await fetch(`${API_BASE_URL}/teamleader/profile/update/`, {
        method: 'PUT',
        headers: { Authorization: `Token ${token}` },
        body,
      });

      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        setEditMode(false);
        setError('');
      } else setError('Failed to update profile');
    } catch {
      setError('Error updating profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() === '') return;
    const skillsArray = (formData.skills || '').split(',').map(s => s.trim());
    if (!skillsArray.includes(newSkill.trim())) {
      skillsArray.push(newSkill.trim());
      setFormData(prev => ({ ...prev, skills: skillsArray.join(',') }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    const updated = (formData.skills || '')
      .split(',')
      .map(s => s.trim())
      .filter(s => s && s !== skillToRemove);
    setFormData(prev => ({ ...prev, skills: updated.join(',') }));
  };

  const renderSkills = () => {
    const skillsArray = (formData.skills || '').split(',').map(s => s.trim()).filter(Boolean);

    return (
      <div className="mt-6">
        {editMode && (
          <div className="mb-6 group">
            <div className="relative bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 p-6 rounded-2xl border border-gradient-to-r from-indigo-200 to-cyan-200 shadow-inner">
              <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent rounded-2xl"></div>
              <div className="relative flex gap-4">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a new skill..."
                    className="w-full px-5 py-4 pl-12 bg-white/80 backdrop-blur-sm border-2 border-indigo-200/50 rounded-2xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all duration-300 text-gray-800 placeholder-gray-500 shadow-lg"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                  />
                  <div className="absolute left-4 top-4 p-1 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg">
                    <Star className="w-4 h-4 text-white" />
                  </div>
                </div>
                <button
                  onClick={handleAddSkill}
                  type="button"
                  className="group px-8 py-4 bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 text-white rounded-2xl hover:from-indigo-700 hover:via-blue-700 hover:to-cyan-700 transition-all duration-300 flex items-center gap-3 shadow-xl shadow-indigo-500/25 hover:shadow-2xl hover:shadow-indigo-500/40 transform hover:scale-105 hover:-translate-y-1"
                >
                  <div className="p-1 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors duration-300">
                    <Plus className="w-4 h-4" />
                  </div>
                  <span className="font-semibold">Add Skill</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-4">
          {skillsArray.map((skill, i) => (
            <div
              key={skill}
              className="group relative overflow-hidden bg-gradient-to-br from-indigo-100 via-blue-100 to-cyan-100 border-2 border-indigo-200/50 text-indigo-800 px-6 py-3 rounded-2xl text-sm flex items-center gap-3 hover:from-indigo-200 hover:via-blue-200 hover:to-cyan-200 transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-indigo-500/25 transform hover:scale-105 hover:-translate-y-1"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center gap-3">
                <div className="p-1 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg shadow-lg">
                  <Star className="w-3 h-3 text-white" />
                </div>
                <span className="font-semibold text-indigo-900">{skill}</span>
                {editMode && (
                  <button
                    onClick={() => handleRemoveSkill(skill)}
                    className="ml-2 p-1.5 text-red-500 hover:text-white hover:bg-red-500 rounded-full transition-all duration-300 transform hover:scale-110"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(120,119,198,0.1),transparent)] bg-[radial-gradient(circle_at_70%_80%,rgba(59,130,246,0.1),transparent)]"></div>
        <div className="relative">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin shadow-2xl"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin animation-delay-150"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(120,119,198,0.1),transparent)] bg-[radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.1),transparent)] bg-[radial-gradient(circle_at_40%_80%,rgba(139,92,246,0.08),transparent)]"></div>
      <div className="absolute top-0 left-0 w-72 h-72 bg-gradient-to-br from-indigo-100/50 to-transparent rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-cyan-100/50 to-transparent rounded-full blur-3xl animate-pulse animation-delay-300"></div>
      
      <div className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="relative mb-12 rounded-3xl overflow-hidden shadow-2xl group">
            <div className="relative h-72 md:h-96">
              <div 
                className="w-full h-full bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 relative overflow-hidden"
                style={{
                  backgroundImage: profile.background_image ? `url(http://localhost:8000${profile.background_image})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-transparent to-cyan-900/20"></div>
                
                {/* Animated Particles */}
                <div className="absolute top-10 left-10 w-2 h-2 bg-white/60 rounded-full animate-ping"></div>
                <div className="absolute top-20 right-20 w-1 h-1 bg-cyan-400/80 rounded-full animate-ping animation-delay-150"></div>
                <div className="absolute bottom-20 left-1/4 w-1.5 h-1.5 bg-indigo-400/70 rounded-full animate-ping animation-delay-300"></div>
              </div>
              
              {editMode && (
                <label className="absolute bottom-8 right-8 group cursor-pointer">
                  <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl hover:bg-white transition-all duration-300 transform hover:scale-110 hover:-translate-y-1">
                    <Camera className="w-6 h-6 text-indigo-600" />
                  </div>
                  <input type="file" name="background_image" onChange={handleChange} className="hidden" accept="image/*" />
                </label>
              )}
            </div>
          </div>

          {/* Main Profile Card with Advanced Glassmorphism */}
          <div className="bg-gradient-to-br from-white/90 to-gray-50/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-gray-200/50 p-10 -mt-32 relative z-20 group hover:from-white hover:to-gray-50 transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/30 to-transparent rounded-3xl"></div>
            
            {/* Profile Header */}
            <div className="relative flex flex-col lg:flex-row items-center lg:items-start gap-8 mb-12">
              <div className="relative group">
                <div className="w-44 h-44 rounded-full p-1.5 bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500 shadow-2xl shadow-indigo-500/50 group-hover:shadow-3xl group-hover:shadow-indigo-500/60 transition-all duration-500">
                  <div 
                    className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden border-4 border-white/50"
                    style={{
                      backgroundImage: profile.profile_image ? `url(http://localhost:8000${profile.profile_image})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  >
                    {!profile.profile_image && (
                      <User className="w-20 h-20 text-gray-400" />
                    )}
                  </div>
                </div>
                
                {editMode && (
                  <label className="absolute -bottom-3 -right-3 cursor-pointer group">
                    <div className="bg-gradient-to-br from-indigo-600 to-blue-600 p-3 rounded-2xl shadow-2xl hover:from-indigo-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-110 hover:-translate-y-1">
                      <Camera className="w-5 h-5 text-white" />
                    </div>
                    <input type="file" name="profile_image" onChange={handleChange} className="hidden" accept="image/*" />
                  </label>
                )}
              </div>

              <div className="flex-1 text-center lg:text-left">
                <h1 className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-gray-800 via-indigo-600 to-blue-600 bg-clip-text text-transparent mb-4 leading-tight">
                  {profile.first_name} {profile.last_name}
                </h1>
                <p className="text-gray-700 text-xl flex items-center justify-center lg:justify-start gap-3 font-medium">
                  <div className="p-2 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg">
                    <Briefcase className="w-5 h-5 text-white" />
                  </div>
                  {profile.designation || 'Team Leader'}
                </p>
              </div>

              <div className="flex gap-4">
                {!editMode ? (
                  <button
                    onClick={() => setEditMode(true)}
                    className="group px-8 py-4 bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 text-white rounded-2xl shadow-2xl shadow-indigo-500/30 hover:from-indigo-700 hover:via-blue-700 hover:to-cyan-700 transition-all duration-400 flex items-center gap-3 transform hover:scale-105 hover:-translate-y-2 font-semibold"
                  >
                    <div className="p-1 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors duration-300">
                      <Edit3 className="w-5 h-5" />
                    </div>
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex gap-4">
                    <button
                      onClick={() => {
                        setEditMode(false);
                        setFormData(profile);
                        setError('');
                      }}
                      className="px-8 py-4 bg-gray-200/80 backdrop-blur-sm text-gray-700 rounded-2xl hover:bg-gray-200 transition-all duration-300 flex items-center gap-3 font-semibold border border-gray-300/50"
                    >
                      <X className="w-5 h-5" />
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isLoading}
                      className="group px-8 py-4 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-2xl shadow-2xl shadow-green-500/30 hover:from-green-700 hover:to-emerald-700 transition-all duration-400 flex items-center gap-3 disabled:opacity-50 transform hover:scale-105 hover:-translate-y-2 font-semibold"
                    >
                      {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <div className="p-1 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors duration-300">
                          <Save className="w-5 h-5" />
                        </div>
                      )}
                      {isLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Information Grid with Advanced Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              {[
                { field: 'email', icon: Mail, type: 'email', color: 'from-pink-500 to-rose-500' },
                { field: 'phone', icon: Phone, type: 'tel', color: 'from-green-500 to-emerald-500' },
                { field: 'place', icon: MapPin, type: 'text', color: 'from-purple-500 to-violet-500' },
                { field: 'designation', icon: Briefcase, type: 'text', color: 'from-orange-500 to-amber-500' }
              ].map(({ field, icon: Icon, type, color }) => (
                <div key={field} className="group">
                  <label className="block text-lg font-bold text-gray-800 mb-4 capitalize flex items-center gap-3">
                    <div className={`p-2 bg-gradient-to-br ${color} rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    {field}
                  </label>
                  <input
                    name={field}
                    type={type}
                    value={formData[field] || ''}
                    onChange={handleChange}
                    readOnly={!editMode}
                    className={`w-full px-6 py-4 rounded-2xl transition-all duration-300 text-lg ${
                      editMode
                        ? 'bg-white/80 backdrop-blur-sm border-2 border-indigo-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-400 focus:bg-white text-gray-800 placeholder-gray-500 shadow-lg'
                        : 'bg-gray-50/80 border-2 border-gray-200 cursor-not-allowed text-gray-600 backdrop-blur-sm'
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Advanced Skills Section */}
            <div className="mb-12">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl shadow-xl">
                  <Star className="w-6 h-6 text-white" />
                </div>
                Skills & Expertise
              </h3>
              {renderSkills()}
            </div>

            {/* Enhanced Description Section */}
            <div>
              <label className="block text-2xl font-bold text-gray-800 mb-6 flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-xl">
                  <User className="w-6 h-6 text-white" />
                </div>
                About Me
              </label>
              <div className="relative">
                <textarea
                  name="description"
                  rows="8"
                  value={formData.description || ''}
                  onChange={handleChange}
                  readOnly={!editMode}
                  placeholder="Share your story, achievements, and what drives you as a leader..."
                  className={`w-full px-6 py-5 rounded-2xl transition-all duration-300 resize-none text-lg leading-relaxed ${
                    editMode
                      ? 'bg-white/80 backdrop-blur-sm border-2 border-indigo-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-400 focus:bg-white text-gray-800 placeholder-gray-500 shadow-lg'
                      : 'bg-gray-50/80 border-2 border-gray-200 cursor-not-allowed text-gray-600 backdrop-blur-sm'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/20 to-transparent rounded-2xl pointer-events-none"></div>
              </div>
            </div>

            {/* Enhanced Error Message */}
            {error && (
              <div className="mt-8 p-6 bg-red-50/90 backdrop-blur-sm border-2 border-red-200 rounded-2xl shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-red-500 rounded-xl">
                    <X className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-red-700 font-semibold text-lg">{error}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamLeaderProfile;