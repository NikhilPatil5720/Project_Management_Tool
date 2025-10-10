import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { getUserRole } from '../../utils/auth';
import LogoutButton from '../../components/LogoutButton';

const TeamManagement = () => {
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [showProjectMemberModal, setShowProjectMemberModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState('teams');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    leaderId: '',
    memberIds: []
  });

  const userRole = getUserRole();

  useEffect(() => {
    fetchTeams();
    fetchProjects();
    fetchUsers();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await api.get('/teams');
      setTeams(response.data);
    } catch (err) {
      setError('Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects/admin/all');
      setProjects(response.data);
    } catch (err) {
      setError('Failed to fetch projects');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (err) {
      setError('Failed to fetch users');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTeam) {
        await api.put(`/teams/${editingTeam._id}`, formData);
        setMessage('Team updated successfully');
      } else {
        await api.post('/teams', formData);
        setMessage('Team created successfully');
      }
      resetForm();
      fetchTeams();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save team');
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (!window.confirm('Are you sure you want to delete this team?')) return;

    try {
      await api.delete(`/teams/${teamId}`);
      setMessage('Team deleted successfully');
      fetchTeams();
    } catch (err) {
      setError('Failed to delete team');
    }
  };

  const handleEditTeam = (team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name,
      description: team.description || '',
      leaderId: team.leader?._id || '',
      memberIds: team.members.map(member => member._id)
    });
    setShowCreateForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      leaderId: '',
      memberIds: []
    });
    setEditingTeam(null);
    setEditingProject(null);
    setShowCreateForm(false);
    setShowProjectMemberModal(false);
    setSelectedProject(null);
  };

  // Project Management Functions
  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project? This will delete all associated boards and tasks.')) return;

    try {
      await api.delete(`/projects/admin/${projectId}`);
      setMessage('Project deleted successfully');
      fetchProjects();
    } catch (err) {
      setError('Failed to delete project');
    }
  };

  const handleEditProject = (project) => {
    setSelectedProject(project);
    setShowProjectMemberModal(true);
  };

  const handleAddMemberToProject = async (projectId, userEmail) => {
    try {
      await api.post(`/projects/${projectId}/members`, { 
        email: userEmail, 
        role: 'member' 
      });
      setMessage('Member added to project successfully');
      fetchProjects();
      
      // Update the selected project in the modal
      if (selectedProject && selectedProject._id === projectId) {
        const updatedProjects = await api.get('/projects/admin/all');
        const updatedProject = updatedProjects.data.find(p => p._id === projectId);
        if (updatedProject) {
          setSelectedProject(updatedProject);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member to project');
    }
  };

  const handleRemoveMemberFromProject = async (projectId, userId) => {
    if (!window.confirm('Are you sure you want to remove this member from the project?')) return;

    try {
      await api.delete(`/projects/${projectId}/members/${userId}`);
      setMessage('Member removed from project successfully');
      fetchProjects();
      
      // Update the selected project in the modal
      if (selectedProject && selectedProject._id === projectId) {
        const updatedProjects = await api.get('/projects/admin/all');
        const updatedProject = updatedProjects.data.find(p => p._id === projectId);
        if (updatedProject) {
          setSelectedProject(updatedProject);
        }
      }
    } catch (err) {
      setError('Failed to remove member from project');
    }
  };

  const handleMemberChange = (userId, isChecked) => {
    if (isChecked) {
      setFormData(prev => ({
        ...prev,
        memberIds: [...prev.memberIds, userId]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        memberIds: prev.memberIds.filter(id => id !== userId)
      }));
    }
  };

  // Clear messages after 3 seconds
  useEffect(() => {
    if (message || error) {
      const timer = setTimeout(() => {
        setMessage('');
        setError('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, error]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && showProjectMemberModal) {
        setShowProjectMemberModal(false);
        setSelectedProject(null);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showProjectMemberModal]);

  if (userRole !== 'Admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl p-8 shadow-lg max-w-md">
          <svg className="mx-auto h-16 w-16 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl p-8 shadow-lg">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-6"></div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading Teams</h3>
          <p className="text-gray-600">Fetching team and project data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
              Teams & Projects Management
            </h1>
            <p className="text-gray-600 mt-2 text-lg">Manage teams and projects across your organization</p>
          </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            {activeTab === 'teams' && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create New Team
              </button>
            )}
            <LogoutButton />
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl p-1 shadow-sm">
            <nav className="flex space-x-1">
              <button
                onClick={() => setActiveTab('teams')}
                className={`flex-1 py-3 px-6 rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                  activeTab === 'teams'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-blue-700 hover:bg-white/60'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Teams ({teams.length})
              </button>
              <button
                onClick={() => setActiveTab('projects')}
                className={`flex-1 py-3 px-6 rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                  activeTab === 'projects'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-blue-700 hover:bg-white/60'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                Projects ({projects.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Messages */}
        {message && (
          <div className="mb-6">
            <div className="bg-green-50/80 backdrop-blur-sm border border-green-200/50 rounded-xl p-4 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-green-800 font-medium">{message}</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6">
            <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/50 rounded-xl p-4 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Project Member Management Modal */}
        {showProjectMemberModal && selectedProject && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto m-4">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Manage Project Members</h2>
                    <p className="text-gray-600 mt-1">{selectedProject.name}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowProjectMemberModal(false);
                      setSelectedProject(null);
                    }}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="p-6">
                {/* Current Members */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Members ({selectedProject.members?.filter(member => member?.user).length || 0})</h3>
                  {selectedProject.members && selectedProject.members.filter(member => member?.user).length > 0 ? (
                    <div className="space-y-3">
                      {selectedProject.members.filter(member => member?.user).map(member => (
                        <div key={member.user._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-medium">
                                {(member.user?.name || member.user?.email || 'U').charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {member.user?.name || member.user?.email || 'Unknown User'}
                              </div>
                              <div className="text-sm text-gray-500">{member.user?.email || 'No email'}</div>
                              <div className="text-xs text-blue-600 font-medium">
                                {member.role === 'admin' ? 'Project Admin' : 'Member'}
                              </div>
                            </div>
                          </div>
                          {member.role !== 'admin' && (
                            <button
                              onClick={() => handleRemoveMemberFromProject(selectedProject._id, member.user._id)}
                              className="px-3 py-1 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg text-sm font-medium transition-colors"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      No members in this project yet
                    </div>
                  )}
                </div>

                {/* Add Member Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Member</h3>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <input
                          type="email"
                          placeholder="Enter user email address"
                          className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              const email = e.target.value.trim();
                              if (email) {
                                handleAddMemberToProject(selectedProject._id, email);
                                e.target.value = '';
                              }
                            }
                          }}
                        />
                      </div>
                      <button
                        onClick={(e) => {
                          const emailInput = e.target.parentElement.querySelector('input[type="email"]');
                          const email = emailInput.value.trim();
                          if (email) {
                            handleAddMemberToProject(selectedProject._id, email);
                            emailInput.value = '';
                          }
                        }}
                        className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Add Member
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Enter the email address of the user you want to add to this project.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content based on active tab */}
        {activeTab === 'teams' && (
          <>
            {/* Create/Edit Team Form */}
            {showCreateForm && (
              <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg p-6 mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  {editingTeam ? '✏️ Edit Team' : '🚀 Create New Team'}
                </h2>
            
                <form onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Team Name *</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full p-3 bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        required
                        placeholder="Enter team name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Team Leader *</label>
                      <select
                        value={formData.leaderId}
                        onChange={(e) => setFormData({...formData, leaderId: e.target.value})}
                        className="w-full p-3 bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        required
                      >
                        <option value="">Select Team Leader</option>
                        {users.map(user => (
                          <option key={user._id} value={user._id}>
                            {user.name || user.email}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full p-3 bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      rows="3"
                      placeholder="Enter team description"
                    />
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-3">Team Members</label>
                    <div className="max-h-60 overflow-y-auto bg-white/40 backdrop-blur-sm border border-white/40 rounded-xl p-4">
                      {users.map(user => (
                        <label key={user._id} className="flex items-center space-x-3 p-2 hover:bg-white/60 rounded-lg transition-all duration-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.memberIds.includes(user._id)}
                            onChange={(e) => handleMemberChange(user._id, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                          />
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                              <span className="text-white text-sm font-semibold">
                                {(user.name || user.email).charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{user.name || user.email}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-4">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-3 bg-white/60 backdrop-blur-sm border border-white/40 text-gray-700 font-medium rounded-xl hover:bg-white/80 transition-all duration-200 shadow-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      {editingTeam ? '✏️ Update Team' : '🚀 Create Team'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Teams List */}
            {teams.length === 0 ? (
              <div className="text-center py-16">
                <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl p-8 max-w-md mx-auto shadow-lg">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No teams yet</h3>
                  <p className="text-gray-600 mb-6">Create your first team to get started organizing your workforce</p>
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Create First Team
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teams.map(team => (
                  <div key={team._id} className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-700 transition-colors">{team.name}</h3>
                          <p className="text-gray-600 text-sm leading-relaxed">{team.description || 'No description provided'}</p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleEditTeam(team)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 hover:scale-110"
                            title="Edit team"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteTeam(team._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 hover:scale-110"
                            title="Delete team"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* Team Leader */}
                      {team.leader && (
                        <div className="mb-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-200">
                          <div className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                            Team Leader
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                              <span className="text-white text-sm font-bold">
                                {(team.leader.name || team.leader.email).charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{team.leader.name || team.leader.email}</div>
                              <div className="text-sm text-gray-600">{team.leader.email}</div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Team Members */}
                      <div>
                        <div className="text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Team Members
                          </span>
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-lg text-xs font-bold">
                            {team.members.length}
                          </span>
                        </div>
                        {team.members.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {team.members.slice(0, 4).map(member => (
                              <div key={member._id} className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm border border-white/40 rounded-lg px-3 py-2 hover:bg-white/80 transition-all duration-200">
                                <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                                  <span className="text-white text-xs font-bold">
                                    {(member.name || member.email).charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <span className="text-sm font-medium text-gray-800">{member.name || member.email}</span>
                              </div>
                            ))}
                            {team.members.length > 4 && (
                              <div className="flex items-center justify-center bg-gray-100 border border-gray-300 rounded-lg px-3 py-2">
                                <span className="text-sm font-semibold text-gray-600">+{team.members.length - 4} more</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 italic bg-gray-50 rounded-lg p-3">No members assigned yet</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              All Projects
            </h2>
            
            {projects.length === 0 ? (
              <div className="text-center py-16">
                <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl p-8 max-w-md mx-auto shadow-lg">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No projects yet</h3>
                  <p className="text-gray-600">Projects will appear here once users create them</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map(project => (
                  <div key={project._id} className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-700 transition-colors">{project.name}</h3>
                          <p className="text-gray-600 text-sm leading-relaxed">{project.description || 'No description provided'}</p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleEditProject(project)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 hover:scale-110"
                            title="Manage members"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteProject(project._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 hover:scale-110"
                            title="Delete project"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* Project Stats */}
                      {project.stats && (
                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200 hover:from-blue-100 hover:to-blue-200 transition-all duration-200">
                            <div className="text-blue-600 text-2xl font-bold">{project.stats.totalTasks}</div>
                            <div className="text-blue-700 text-sm font-semibold">Total Tasks</div>
                          </div>
                          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200 hover:from-green-100 hover:to-green-200 transition-all duration-200">
                            <div className="text-green-600 text-2xl font-bold">{project.stats.completedTasks}</div>
                            <div className="text-green-700 text-sm font-semibold">Completed</div>
                          </div>
                        </div>
                      )}

                      {/* Project Members */}
                      <div className="mb-6">
                        <div className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                          </svg>
                          Members ({project.members?.filter(member => member?.user).length || 0})
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {project.members?.filter(member => member?.user).slice(0, 5).map(member => (
                            <div key={member.user._id} className="relative group">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-sm font-semibold shadow-lg">
                                {(member.user?.name || member.user?.email || 'U').charAt(0).toUpperCase()}
                              </div>
                              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 shadow-lg">
                                {member.user?.name || member.user?.email || 'Unknown User'}
                                {member.role === 'admin' && ' (Admin)'}
                              </div>
                            </div>
                          ))}
                          {project.members?.filter(member => member?.user).length > 5 && (
                            <div className="w-10 h-10 bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl flex items-center justify-center text-gray-600 text-sm font-semibold">
                              +{project.members.filter(member => member?.user).length - 5}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Project Actions */}
                      <div className="flex gap-3">
                        <button
                          onClick={() => window.open(`/projects/${project._id}`, '_blank')}
                          className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                          View Project
                        </button>
                        <button
                          onClick={() => handleEditProject(project)}
                          className="flex-1 px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white text-sm font-medium rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                          Manage Members
                        </button>
                      </div>

                      {/* Created Date */}
                      <div className="text-xs text-gray-500 mt-4 pt-4 border-t border-gray-200 flex items-center gap-2">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Created: {new Date(project.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamManagement;
