import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { getUserRole } from '../../utils/auth';

const TeamManagement = () => {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    leaderId: '',
    memberIds: []
  });

  const userRole = getUserRole();

  useEffect(() => {
    fetchTeams();
    fetchUsers();
  }, []);

  const fetchTeams = async () => {
    try {
      const res = await api.get('/teams');
      setTeams(res.data);
    } catch (err) {
      setError('Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      setError('Failed to fetch users');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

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

  const handleDelete = async (teamId) => {
    if (!window.confirm('Are you sure you want to delete this team?')) return;

    try {
      await api.delete(`/teams/${teamId}`);
      setMessage('Team deleted successfully');
      fetchTeams();
    } catch (err) {
      setError('Failed to delete team');
    }
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name,
      description: team.description || '',
      leaderId: team.leader._id,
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
    setShowCreateForm(false);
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

  if (userRole !== 'Admin') {
    return (
      <div className="container mx-auto p-4">
        <p className="text-red-500">You do not have permission to view this page.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <p>Loading teams...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Team Management</h1>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Create New Team
        </button>
      </div>

      {message && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Create/Edit Team Form */}
      {showCreateForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingTeam ? 'Edit Team' : 'Create New Team'}
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">Team Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Team Leader *</label>
                <select
                  value={formData.leaderId}
                  onChange={(e) => setFormData({...formData, leaderId: e.target.value})}
                  className="w-full p-2 border rounded"
                  required
                >
                  <option value="">Select a leader</option>
                  {users.map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email}) - {user.role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full p-2 border rounded"
                rows="3"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Team Members</label>
              <div className="max-h-40 overflow-y-auto border rounded p-2">
                {users.map(user => (
                  <div key={user._id} className="flex items-center mb-2">
                    <input
                      type="checkbox"
                      id={`member-${user._id}`}
                      checked={formData.memberIds.includes(user._id) || formData.leaderId === user._id}
                      onChange={(e) => handleMemberChange(user._id, e.target.checked)}
                      disabled={formData.leaderId === user._id}
                      className="mr-2"
                    />
                    <label htmlFor={`member-${user._id}`} className="text-sm">
                      {user.name} ({user.email}) - {user.role}
                      {formData.leaderId === user._id && <span className="text-blue-500 ml-1">(Leader)</span>}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
              >
                {editingTeam ? 'Update Team' : 'Create Team'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Teams List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teams.map(team => (
          <div key={team._id} className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-lg font-semibold">{team.name}</h3>
              <div className="flex gap-1">
                <button
                  onClick={() => handleEdit(team)}
                  className="text-blue-500 hover:text-blue-700 text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(team._id)}
                  className="text-red-500 hover:text-red-700 text-sm ml-2"
                >
                  Delete
                </button>
              </div>
            </div>
            
            {team.description && (
              <p className="text-gray-600 text-sm mb-3">{team.description}</p>
            )}
            
            <div className="mb-2">
              <span className="text-sm font-medium">Leader: </span>
              <span className="text-sm">{team.leader.name} ({team.leader.role})</span>
            </div>
            
            <div className="mb-2">
              <span className="text-sm font-medium">Members: </span>
              <span className="text-sm">{team.members.length}</span>
            </div>
            
            <div className="text-xs text-gray-500">
              Created: {new Date(team.createdAt).toLocaleDateString()}
            </div>
            
            {team.members.length > 0 && (
              <div className="mt-3">
                <details className="text-sm">
                  <summary className="cursor-pointer font-medium">View Members</summary>
                  <ul className="mt-2 ml-4">
                    {team.members.map(member => (
                      <li key={member._id} className="text-xs text-gray-600">
                        {member.name} ({member.role})
                        {team.leader._id === member._id && <span className="text-blue-500 ml-1">(Leader)</span>}
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            )}
          </div>
        ))}
      </div>

      {teams.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No teams found. Create your first team to get started!</p>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;
