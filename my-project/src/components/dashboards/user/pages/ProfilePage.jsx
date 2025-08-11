import React, { useEffect, useState } from 'react';
import { Camera, Edit3, Save, X, MapPin, Mail, Phone, User, Briefcase, Star, Plus } from 'lucide-react';
import { authService, apiService } from '../../../../services';
import { useAuth } from '../../../../hooks';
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
    fetch(`${API_BASE_URL}/user/profile/`, {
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
      const res = await fetch(`${API_BASE_URL}/user/profile/update/`, {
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
      <div className="mt-4">
        {editMode && (
          <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-white rounded-xl border border-blue-100">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a new skill"
                  className="w-full px-4 py-3 pl-10 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/70 backdrop-blur-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                />
                <Star className="absolute left-3 top-3.5 w-4 h-4 text-blue-400" />
              </div>
              <button
                onClick={handleAddSkill}
                type="button"
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-blue-200"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {skillsArray.map((skill, i) => (
            <div
              key={skill}
              className="group relative bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 text-blue-800 px-4 py-2 rounded-full text-sm flex items-center gap-2 hover:from-blue-100 hover:to-blue-200 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <Star className="w-3 h-3 text-blue-600" />
              <span className="font-medium">{skill}</span>
              {editMode && (
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="ml-1 p-1 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full transition-colors duration-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="relative mb-8 rounded-2xl overflow-hidden shadow-2xl">
          <div className="relative h-64 md:h-80">
            <div 
              className="w-full h-full bg-gradient-to-r from-blue-500 to-blue-700"
              style={{
                backgroundImage: profile.background_image ? `url(http://localhost:8000${profile.background_image})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            
            {editMode && (
              <label className="absolute bottom-6 right-6 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg cursor-pointer hover:bg-white transition-colors duration-200">
                <Camera className="w-5 h-5 text-blue-600" />
                <input type="file" name="background_image" onChange={handleChange} className="hidden" accept="image/*" />
              </label>
            )}
          </div>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 -mt-20 relative z-10">
          {/* Profile Header */}
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
            <div className="relative">
              <div className="w-36 h-36 rounded-full p-1 bg-gradient-to-r from-blue-500 to-blue-600">
                <div 
                  className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden"
                  style={{
                    backgroundImage: profile.profile_image ? `url(http://localhost:8000${profile.profile_image})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  {!profile.profile_image && (
                    <User className="w-16 h-16 text-blue-300" />
                  )}
                </div>
              </div>
              {editMode && (
                <label className="absolute -bottom-2 -right-2 bg-blue-600 p-2 rounded-full cursor-pointer shadow-lg hover:bg-blue-700 transition-colors duration-200">
                  <Camera className="w-4 h-4 text-white" />
                  <input type="file" name="profile_image" onChange={handleChange} className="hidden" accept="image/*" />
                </label>
              )}
            </div>

            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-2">
                {profile.first_name} {profile.last_name}
              </h1>
              <p className="text-gray-600 text-lg flex items-center justify-center md:justify-start gap-2">
                <Briefcase className="w-5 h-5 text-blue-500" />
                {profile.designation || 'Team Leader'}
              </p>
            </div>

            <div className="flex gap-3">
              {!editMode ? (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl shadow-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-2 transform hover:scale-105"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setEditMode(false);
                      setFormData(profile);
                      setError('');
                    }}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors duration-200 flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isLoading}
                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl shadow-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Contact Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {[
              { field: 'email', icon: Mail, type: 'email' },
              { field: 'phone', icon: Phone, type: 'tel' },
              { field: 'place', icon: MapPin, type: 'text' },
              { field: 'designation', icon: Briefcase, type: 'text' }
            ].map(({ field, icon: Icon, type }) => (
              <div key={field} className="group">
                <label className="block text-sm font-semibold text-gray-700 mb-2 capitalize flex items-center gap-2">
                  <Icon className="w-4 h-4 text-blue-500" />
                  {field}
                </label>
                <input
                  name={field}
                  type={type}
                  value={formData[field] || ''}
                  onChange={handleChange}
                  readOnly={!editMode}
                  className={`w-full px-4 py-3 border rounded-xl transition-all duration-200 ${
                    editMode
                      ? 'bg-white border-blue-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:scale-105'
                      : 'bg-gray-50 border-gray-200 cursor-not-allowed'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Skills Section */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-blue-500" />
              Skills & Expertise
            </h3>
            {renderSkills()}
          </div>

          {/* Description Section */}
          <div>
            <label className="block text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-500" />
              About Me
            </label>
            <textarea
              name="description"
              rows="6"
              value={formData.description || ''}
              onChange={handleChange}
              readOnly={!editMode}
              placeholder="Tell us about yourself..."
              className={`w-full px-4 py-3 border rounded-xl transition-all duration-200 resize-none ${
                editMode
                  ? 'bg-white border-blue-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:scale-105'
                  : 'bg-gray-50 border-gray-200 cursor-not-allowed'
              }`}
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-600 font-medium">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamLeaderProfile;