import React, { useState, useEffect, useCallback } from 'react';
import api from '../../lib/api';
import { getUserRole } from '../../utils/auth';
import LogoutButton from '../../components/LogoutButton';

const ProjectOverview = () => {
  const [projects, setProjects] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const userRole = getUserRole();

  const fetchProjectAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const res = await api.get('/projects/admin/analytics');
      setAnalytics(res.data);
      setError('');
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to fetch analytics');
    } finally {
      if (isRefresh) setRefreshing(false);
    }
  }, []);

  const fetchAllProjects = useCallback(async (isRefresh = false) => {
    try {
      const res = await api.get('/projects/admin/all');
      setProjects(res.data);
      setLastUpdated(new Date());
      setError('');
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError('Failed to fetch projects');
    } finally {
      if (!isRefresh) setLoading(false);
    }
  }, []);

  const refreshData = useCallback(async () => {
    await Promise.all([
      fetchProjectAnalytics(true),
      fetchAllProjects(true)
    ]);
  }, [fetchProjectAnalytics, fetchAllProjects]);

  useEffect(() => {
    if (userRole === 'Admin') {
      fetchProjectAnalytics();
      fetchAllProjects();
    }
  }, [userRole, fetchProjectAnalytics, fetchAllProjects]);

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefresh || userRole !== 'Admin') return;

    const interval = setInterval(() => {
      refreshData();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, userRole, refreshData]);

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
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading Dashboard</h3>
          <p className="text-gray-600">Fetching project data and analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header with Controls */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 mt-2 text-lg">Monitor and manage your organization's projects</p>
              {lastUpdated && (
                <p className="text-sm text-gray-500 mt-1 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              {/* Auto-refresh toggle */}
              <label className="flex items-center gap-2 text-sm bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl px-4 py-2 shadow-sm hover:bg-white/80 transition-all duration-200">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                />
                <span className="text-gray-700 font-medium">Auto-refresh (30s)</span>
              </label>
              
              {/* Manual refresh button */}
              <button
                onClick={refreshData}
                disabled={refreshing}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl font-medium"
              >
                <svg 
                  className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>

              {/* Logout Button */}
              <LogoutButton />
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mt-6 p-4 bg-red-50/80 backdrop-blur-sm border border-red-200/50 rounded-xl shadow-sm">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span className="text-red-800 font-medium">{error}</span>
              </div>
            </div>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl p-1 shadow-sm">
            <nav className="flex space-x-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex-1 py-3 px-6 rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                  activeTab === 'overview'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-blue-700 hover:bg-white/60'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Analytics Overview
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
                All Projects ({projects.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Analytics Overview Tab */}
        {activeTab === 'overview' && (
        <div className="space-y-6">
          {analytics ? (
            <>
              {/* Key Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white/60 backdrop-blur-sm border border-white/40 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-600 text-sm font-semibold">Total Projects</p>
                      <p className="text-3xl font-bold text-blue-700 mt-1">{analytics.overview.totalProjects}</p>
                      <p className="text-xs text-blue-500 mt-1">Active workspaces</p>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/60 backdrop-blur-sm border border-white/40 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-600 text-sm font-semibold">Total Users</p>
                      <p className="text-3xl font-bold text-green-700 mt-1">{analytics.overview.totalUsers}</p>
                      <p className="text-xs text-green-500 mt-1">Registered members</p>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/60 backdrop-blur-sm border border-white/40 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-600 text-sm font-semibold">Total Tasks</p>
                      <p className="text-3xl font-bold text-purple-700 mt-1">{analytics.overview.totalTasks}</p>
                      <p className="text-xs text-purple-500 mt-1">All assignments</p>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/60 backdrop-blur-sm border border-white/40 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-600 text-sm font-semibold">Completion Rate</p>
                      <p className="text-3xl font-bold text-orange-700 mt-1">{analytics.overview.completionRate}%</p>
                      <p className="text-xs text-orange-500 mt-1">Overall progress</p>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Analytics Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity Card */}
                <div className="bg-white/60 backdrop-blur-sm border border-white/40 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Recent Activity
                    </h3>
                    <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Last 30 days</span>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:from-blue-100 hover:to-blue-200 transition-all duration-200">
                      <div className="flex items-center">
                        <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mr-4 shadow-lg">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                        </div>
                        <div>
                          <span className="text-gray-800 font-semibold">New Projects</span>
                          <p className="text-xs text-gray-600">Created this month</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold text-blue-700">{analytics.recent.recentProjects}</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200 hover:from-green-100 hover:to-green-200 transition-all duration-200">
                      <div className="flex items-center">
                        <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl mr-4 shadow-lg">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div>
                          <span className="text-gray-800 font-semibold">Active Users</span>
                          <p className="text-xs text-gray-600">Recently engaged</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold text-green-700">{analytics.recent.activeUsers}</span>
                    </div>
                  </div>
                </div>

                {/* Task Progress Card */}
                <div className="bg-white/60 backdrop-blur-sm border border-white/40 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Task Progress Overview
                  </h3>
                  
                  <div className="space-y-6">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-700 font-semibold">Completed Tasks</span>
                      <span className="text-2xl font-bold text-green-600">{analytics.overview.completedTasks}</span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-700 font-semibold">Remaining Tasks</span>
                      <span className="text-2xl font-bold text-orange-600">
                        {analytics.overview.totalTasks - analytics.overview.completedTasks}
                      </span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="mt-6">
                      <div className="flex justify-between text-sm text-gray-700 mb-3">
                        <span className="font-semibold">Overall Progress</span>
                        <span className="font-bold text-lg">{analytics.overview.completionRate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-4 shadow-inner">
                        <div 
                          className="bg-gradient-to-r from-green-500 via-green-600 to-green-700 h-4 rounded-full transition-all duration-1000 ease-out shadow-lg relative overflow-hidden" 
                          style={{ width: `${analytics.overview.completionRate}%` }}
                        >
                          <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Task Status Breakdown */}
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 hover:shadow-md transition-all duration-200">
                        <p className="text-3xl font-bold text-green-600 mb-1">{analytics.overview.completedTasks}</p>
                        <p className="text-sm text-green-700 font-semibold">Completed</p>
                        <div className="w-full bg-green-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ width: `${analytics.overview.completionRate}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200 hover:shadow-md transition-all duration-200">
                        <p className="text-3xl font-bold text-orange-600 mb-1">{analytics.overview.totalTasks - analytics.overview.completedTasks}</p>
                        <p className="text-sm text-orange-700 font-semibold">Pending</p>
                        <div className="w-full bg-orange-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-orange-500 h-2 rounded-full" 
                            style={{ width: `${100 - analytics.overview.completionRate}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Loading State for Analytics */
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1,2,3,4].map(i => (
                  <div key={i} className="bg-white/60 backdrop-blur-sm border border-white/40 p-6 rounded-xl shadow-lg animate-pulse">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="h-4 bg-gray-300 rounded w-20 mb-2"></div>
                        <div className="h-8 bg-gray-300 rounded w-16"></div>
                      </div>
                      <div className="p-3 bg-gray-300 rounded-xl w-12 h-12"></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[1,2].map(i => (
                  <div key={i} className="bg-white/60 backdrop-blur-sm border border-white/40 p-6 rounded-xl shadow-lg animate-pulse">
                    <div className="h-6 bg-gray-300 rounded w-32 mb-4"></div>
                    <div className="space-y-3">
                      <div className="h-4 bg-gray-300 rounded"></div>
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* All Projects Tab */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          {/* Projects Header with Search */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">All Projects</h2>
              <p className="text-gray-600 mt-1">Manage and monitor all projects in your organization</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search projects..."
                  className="pl-10 pr-4 py-2 bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-700 placeholder-gray-500"
                  onChange={(e) => {
                    // Simple client-side search filter could be added here
                    const searchTerm = e.target.value.toLowerCase();
                    // This would require adding a filtered projects state
                  }}
                />
                <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <span className="text-sm text-gray-600 bg-white/60 backdrop-blur-sm border border-white/40 px-4 py-2 rounded-xl shadow-sm font-medium">
                {projects.length} project{projects.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl p-8 max-w-md mx-auto shadow-lg">
                <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <h3 className="mt-2 text-lg font-semibold text-gray-900">No projects found</h3>
                <p className="mt-2 text-gray-600">Get started by creating a new project to organize your team's work.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {projects.map(project => (
                <div key={project._id} className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
                  {/* Project Header */}
                  <div className="p-6 border-b border-gray-100/50">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-bold text-gray-900 truncate pr-2 group-hover:text-blue-700 transition-colors">{project.name}</h3>
                      <a 
                        href={`/projects/${project._id}`}
                        className="flex items-center text-blue-600 hover:text-blue-700 text-sm font-semibold transition-all duration-200 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-lg"
                      >
                        View
                        <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </a>
                    </div>
                    
                    {project.description && (
                      <p className="text-gray-600 text-sm line-clamp-2 mb-4 leading-relaxed">{project.description}</p>
                    )}
                    
                    {/* Status Badge and Date */}
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                        (project.stats?.completionRate || 0) === 100 
                          ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300' 
                          : (project.stats?.completionRate || 0) > 50 
                          ? 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border border-yellow-300' 
                          : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border border-gray-300'
                      }`}>
                        {(project.stats?.completionRate || 0) === 100 ? '✅ Completed' : 
                         (project.stats?.completionRate || 0) > 50 ? '🔄 In Progress' : '🚀 Getting Started'}
                      </span>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                        {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'No date'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Project Stats */}
                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:from-blue-100 hover:to-blue-200 transition-all duration-200">
                        <p className="text-2xl font-bold text-blue-600">{project.stats?.totalTasks || 0}</p>
                        <p className="text-xs text-blue-700 font-semibold">Total Tasks</p>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 hover:from-green-100 hover:to-green-200 transition-all duration-200">
                        <p className="text-2xl font-bold text-green-600">{project.stats?.completedTasks || 0}</p>
                        <p className="text-xs text-green-700 font-semibold">Completed</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-6">
                      <div className="flex justify-between text-sm text-gray-700 mb-2">
                        <span className="font-semibold">Progress</span>
                        <span className="font-bold">{project.stats?.completionRate || 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                        <div 
                          className={`h-3 rounded-full transition-all duration-500 ${
                            (project.stats?.completionRate || 0) === 100 
                              ? 'bg-gradient-to-r from-green-500 to-green-600' 
                              : (project.stats?.completionRate || 0) > 50 
                              ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' 
                              : 'bg-gradient-to-r from-blue-500 to-blue-600'
                          }`}
                          style={{ width: `${project.stats?.completionRate || 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Team Members */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                          </svg>
                          Team Members
                        </span>
                        <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">{project.members?.filter(member => member?.user).length || 0}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {project.members?.filter(member => member?.user).slice(0, 4).map(member => (
                          <span 
                            key={member.user?._id || `member-${Math.random()}`} 
                            className={`text-xs px-3 py-1 rounded-full font-medium transition-all duration-200 ${
                              member.role === 'admin' 
                                ? 'bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 border border-purple-300' 
                                : 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border border-blue-300'
                            }`}
                          >
                            {member.user?.name || member.user?.email || 'Unknown User'}
                            {member.role === 'admin' && ' ⭐'}
                          </span>
                        ))}
                        {project.members?.filter(member => member?.user).length > 4 && (
                          <span className="text-xs bg-gradient-to-r from-gray-100 to-gray-200 text-gray-600 px-3 py-1 rounded-full border border-gray-300 font-medium">
                            +{project.members.filter(member => member?.user).length - 4} more
                          </span>
                        )}
                      </div>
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

export default ProjectOverview;
