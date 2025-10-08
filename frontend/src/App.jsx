import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Dashboard from './pages/Dashboard';
import ProjectPage from './pages/ProjectPage';
import Login from './pages/auth/login';
import Register from './pages/auth/Register';
import UserProfile from './components/UserProfile';
import ProtectedRoute from './components/ProtectedRoute'; // Import ProtectedRoute
import UserManagement from './pages/Admin/UserManagement'; // Import UserManagement
import TeamManagement from './pages/Admin/TeamManagement'; // Import TeamManagement
import ProjectOverview from './pages/Admin/ProjectOverview'; // Import ProjectOverview
import './index.css';

// Updated AdminPage with navigation to different admin features
const AdminPage = () => (
  <div className="container mx-auto p-4">
    <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
    <p className="mb-6">Welcome to the Admin Dashboard!</p>
    
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-2">User Management</h3>
        <p className="text-gray-600 mb-3">Manage users, roles, and permissions</p>
        <a href="/admin/users" className="text-blue-500 hover:underline">
          Manage Users →
        </a>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-2">Team Management</h3>
        <p className="text-gray-600 mb-3">Create and manage teams and team leaders</p>
        <a href="/admin/teams" className="text-blue-500 hover:underline">
          Manage Teams →
        </a>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-2">Project Overview</h3>
        <p className="text-gray-600 mb-3">View all projects and analytics</p>
        <a href="/admin/projects" className="text-blue-500 hover:underline">
          View Projects →
        </a>
      </div>
    </div>
  </div>
);

function App() {
  const token = localStorage.getItem('token');

  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/projects/:id" element={<ProtectedRoute><ProjectPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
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
