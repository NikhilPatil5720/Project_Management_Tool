import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { getUserRole } from '../../utils/auth';

const ProjectOverview = () => {
  const [projects, setProjects] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const userRole = getUserRole();

  useEffect(() => {
    if (userRole === 'Admin') {
      fetchProjectAnalytics();
      fetchAllProjects();
    }
  }, [userRole]);

  const fetchProjectAnalytics = async () => {
    try {
      const res = await api.get('/projects/admin/analytics');
      setAnalytics(res.data);
    } catch (err) {
      setError('Failed to fetch analytics');
    }
  };

  const fetchAllProjects = async () => {
    try {
      const res = await api.get('/projects/admin/all');
      setProjects(res.data);
    } catch (err) {
      setError('Failed to fetch projects');
    } finally {
      setLoading(false);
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
        <p>Loading project overview...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Project Overview</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded ${
            activeTab === 'overview' 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Analytics Overview
        </button>
        <button
          onClick={() => setActiveTab('projects')}
          className={`px-4 py-2 rounded ${
            activeTab === 'projects' 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All Projects
        </button>
      </div>

      {/* Analytics Overview Tab */}
      {activeTab === 'overview' && analytics && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-sm font-medium text-gray-500">Total Projects</h3>
              <p className="text-2xl font-bold text-blue-600">{analytics.overview.totalProjects}</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
              <p className="text-2xl font-bold text-green-600">{analytics.overview.totalUsers}</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-sm font-medium text-gray-500">Total Tasks</h3>
              <p className="text-2xl font-bold text-purple-600">{analytics.overview.totalTasks}</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-sm font-medium text-gray-500">Completion Rate</h3>
              <p className="text-2xl font-bold text-orange-600">{analytics.overview.completionRate}%</p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-3">Recent Activity (30 days)</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">New Projects</span>
                  <span className="font-semibold">{analytics.recent.recentProjects}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Active Users</span>
                  <span className="font-semibold">{analytics.recent.activeUsers}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-3">Task Progress</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Completed Tasks</span>
                  <span className="font-semibold text-green-600">{analytics.overview.completedTasks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Remaining Tasks</span>
                  <span className="font-semibold text-orange-600">
                    {analytics.overview.totalTasks - analytics.overview.completedTasks}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${analytics.overview.completionRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Projects Tab */}
      {activeTab === 'projects' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">All Projects ({projects.length})</h2>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No projects found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map(project => (
                <div key={project._id} className="bg-white p-4 rounded-lg shadow-md">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold truncate">{project.name}</h3>
                    <a 
                      href={`/projects/${project._id}`}
                      className="text-blue-500 hover:text-blue-700 text-sm"
                    >
                      View →
                    </a>
                  </div>
                  
                  {project.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{project.description}</p>
                  )}
                  
                  {/* Project Stats */}
                  <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-500">Tasks:</span>
                      <span className="font-semibold ml-1">{project.stats.totalTasks}</span>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-500">Done:</span>
                      <span className="font-semibold ml-1 text-green-600">{project.stats.completedTasks}</span>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-500">Members:</span>
                      <span className="font-semibold ml-1">{project.stats.totalMembers}</span>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-500">Progress:</span>
                      <span className="font-semibold ml-1">{project.stats.completionRate}%</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${project.stats.completionRate}%` }}
                    ></div>
                  </div>

                  {/* Members */}
                  <div className="mb-2">
                    <span className="text-sm font-medium">Members: </span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {project.members.slice(0, 3).map(member => (
                        <span 
                          key={member.user._id} 
                          className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded"
                        >
                          {member.user.name}
                          {member.role === 'admin' && ' (Admin)'}
                        </span>
                      ))}
                      {project.members.length > 3 && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          +{project.members.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Created: {new Date(project.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectOverview;
