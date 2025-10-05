import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Trophy, TrendingUp, Calendar, Edit2, Save, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, isAuthenticated, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.profile?.firstName || '',
    lastName: user?.profile?.lastName || '',
    bio: user?.profile?.bio || ''
  });
  const [loading, setLoading] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await updateProfile({ profile: formData });
    
    if (result.success) {
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } else {
      toast.error(result.message);
    }
    
    setLoading(false);
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.profile?.firstName || '',
      lastName: user?.profile?.lastName || '',
      bio: user?.profile?.bio || ''
    });
    setIsEditing(false);
  };

  const getProgressPercentage = (solved, total) => {
    if (total === 0) return 0;
    return Math.round((solved / total) * 100);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Info */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <div className="text-center mb-6">
              <div className="h-24 w-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-12 w-12 text-primary-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{user?.username}</h2>
              <div className="flex items-center justify-center text-gray-600 mt-2">
                <Mail className="h-4 w-4 mr-2" />
                <span className="text-sm">{user?.email}</span>
              </div>
              <div className="flex items-center justify-center text-gray-600 mt-1">
                <Calendar className="h-4 w-4 mr-2" />
                <span className="text-sm">
                  Joined {new Date(user?.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Edit Profile Form */}
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="input"
                    placeholder="Enter your first name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="input"
                    placeholder="Enter your last name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={3}
                    className="input resize-none"
                    placeholder="Tell us about yourself..."
                  />
                </div>
                
                <div className="flex space-x-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex items-center space-x-2 flex-1"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>Save</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn-secondary flex items-center space-x-2"
                  >
                    <X className="h-4 w-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Name</h3>
                  <p className="text-gray-900">
                    {user?.profile?.firstName || user?.profile?.lastName 
                      ? `${user.profile.firstName} ${user.profile.lastName}`.trim()
                      : 'Not provided'
                    }
                  </p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Bio</h3>
                  <p className="text-gray-900">
                    {user?.profile?.bio || 'No bio provided'}
                  </p>
                </div>
                
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn-secondary flex items-center space-x-2 w-full"
                >
                  <Edit2 className="h-4 w-4" />
                  <span>Edit Profile</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stats and Progress */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overall Stats */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Coding Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <Trophy className="h-8 w-8 text-primary-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{user?.stats?.totalSolved || 0}</p>
                <p className="text-gray-600 text-sm">Problems Solved</p>
              </div>
              
              <div className="text-center">
                <TrendingUp className="h-8 w-8 text-success-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">
                  {user?.stats?.acceptanceRate?.toFixed(1) || 0}%
                </p>
                <p className="text-gray-600 text-sm">Acceptance Rate</p>
              </div>
              
              <div className="text-center">
                <div className="h-8 w-8 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-warning-600 font-bold text-sm">S</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{user?.stats?.totalSubmissions || 0}</p>
                <p className="text-gray-600 text-sm">Total Submissions</p>
              </div>
              
              <div className="text-center">
                <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-gray-600 font-bold text-sm">R</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {user?.solvedProblems?.length || 0}
                </p>
                <p className="text-gray-600 text-sm">Unique Solved</p>
              </div>
            </div>
          </div>

          {/* Difficulty Breakdown */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Problems by Difficulty</h3>
            <div className="space-y-4">
              {/* Easy */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-4 w-4 bg-success-500 rounded"></div>
                  <span className="font-medium text-gray-900">Easy</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-success-500 h-2 rounded-full" 
                      style={{ width: `${getProgressPercentage(user?.stats?.easySolved || 0, 50)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-16 text-right">
                    {user?.stats?.easySolved || 0}/50
                  </span>
                </div>
              </div>

              {/* Medium */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-4 w-4 bg-warning-500 rounded"></div>
                  <span className="font-medium text-gray-900">Medium</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-warning-500 h-2 rounded-full" 
                      style={{ width: `${getProgressPercentage(user?.stats?.mediumSolved || 0, 100)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-16 text-right">
                    {user?.stats?.mediumSolved || 0}/100
                  </span>
                </div>
              </div>

              {/* Hard */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-4 w-4 bg-danger-500 rounded"></div>
                  <span className="font-medium text-gray-900">Hard</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-danger-500 h-2 rounded-full" 
                      style={{ width: `${getProgressPercentage(user?.stats?.hardSolved || 0, 50)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-16 text-right">
                    {user?.stats?.hardSolved || 0}/50
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h3>
            {user?.solvedProblems && user.solvedProblems.length > 0 ? (
              <div className="space-y-3">
                {user.solvedProblems.slice(0, 5).map((solved, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-success-600" />
                      <span className="font-medium text-gray-900">Problem Solved</span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {new Date(solved.solvedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No recent activity. Start solving problems to see your progress here!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
