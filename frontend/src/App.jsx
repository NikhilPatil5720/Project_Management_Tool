import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Dashboard from './pages/Dashboard';
import ProjectPage from './pages/ProjectPage';
import Login from './pages/auth/login';
import Register from './pages/auth/Register';
import UserProfile from './components/UserProfile';
import ProfilePage from './pages/ProfilePage'; // Import ProfilePage
import ProtectedRoute from './components/ProtectedRoute'; // Import ProtectedRoute
import UserManagement from './pages/Admin/UserManagement'; // Import UserManagement
import TeamManagement from './pages/Admin/TeamManagement'; // Import TeamManagement
import ProjectOverview from './pages/Admin/ProjectOverview'; // Import ProjectOverview
import LogoutButton from './components/LogoutButton';
import { getUserRole } from './utils/auth';
import './index.css';

// Smart Dashboard Route Component that redirects based on user role
const DashboardRoute = () => {
  const userRole = getUserRole();
  
  if (userRole === 'Admin') {
    return <Navigate to="/admin" replace />;
  }
  
  return <Dashboard />;
};

// Updated AdminPage with modern glass-morphism design
const AdminPage = () => (
  <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
    <div className="container mx-auto p-6">
      {/* Header Section */}
      <div className="mb-8">
        <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.99-1.22A9 9 0 1021 12a8.975 8.975 0 00-.01-.78M15 15l-3-3m0 0l-3-3m3 3v12" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                  Admin Dashboard
                </h1>
                <p className="text-xl text-gray-600">Welcome to the Admin Dashboard! Manage your organization with ease.</p>
              </div>
            </div>
            <LogoutButton />
          </div>
        </div>
      </div>
      
      {/* Admin Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* User Management Card */}
        <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
          <div className="p-8">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-6 shadow-lg group-hover:shadow-xl transition-all duration-300">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-700 transition-colors">User Management</h3>
            <p className="text-gray-600 mb-6 leading-relaxed">Manage users, roles, and permissions across your organization</p>
            <a 
              href="/admin/users" 
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 group"
            >
              Manage Users
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        </div>
        
        {/* Team Management Card */}
        <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
          <div className="p-8">
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-6 shadow-lg group-hover:shadow-xl transition-all duration-300">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-green-700 transition-colors">Team Management</h3>
            <p className="text-gray-600 mb-6 leading-relaxed">Create and manage teams and team leaders</p>
            <a 
              href="/admin/teams" 
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 group"
            >
              Manage Teams
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        </div>
        
        {/* Project Overview Card */}
        <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
          <div className="p-8">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-6 shadow-lg group-hover:shadow-xl transition-all duration-300">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-purple-700 transition-colors">Project Overview</h3>
            <p className="text-gray-600 mb-6 leading-relaxed">View all projects and analytics</p>
            <a 
              href="/admin/projects" 
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 group"
            >
              View Projects
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Quick Stats Section */}
      <div className="mt-8">
        <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
            <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
              <div className="text-blue-600 text-lg font-semibold mb-2">System Health</div>
              <div className="text-blue-700 text-sm">All systems operational</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
              <div className="text-green-600 text-lg font-semibold mb-2">Active Users</div>
              <div className="text-green-700 text-sm">Monitor user activity</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
              <div className="text-purple-600 text-lg font-semibold mb-2">Recent Activity</div>
              <div className="text-purple-700 text-sm">Check latest actions</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

function App() {
  const token = localStorage.getItem('token');

  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<ProtectedRoute><DashboardRoute /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/projects/:id" element={<ProtectedRoute><ProjectPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute requiredRole="Admin"><UserManagement /></ProtectedRoute>} />
        <Route path="/admin/teams" element={<ProtectedRoute requiredRole="Admin"><TeamManagement /></ProtectedRoute>} />
        <Route path="/admin/projects" element={<ProtectedRoute requiredRole="Admin"><ProjectOverview /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute requiredRole="Admin"><AdminPage /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
