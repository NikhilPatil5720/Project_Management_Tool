import React from 'react';
import { logout } from '../utils/auth';

export default function LogoutButton({ variant = 'default', className = '' }) {
  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const baseClasses = "inline-flex items-center font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 group";
  
  const variants = {
    default: "px-3 py-2 md:px-4 md:py-2 bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700",
    minimal: "p-2 text-red-600 hover:bg-red-50 border border-red-200 hover:border-red-300",
    floating: "fixed top-4 right-4 z-50 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-2xl"
  };

  return (
    <button 
      onClick={handleLogout}
      className={`${baseClasses} ${variants[variant]} ${className}`}
      title="Sign Out"
    >
      <svg className="w-4 h-4 md:mr-2 group-hover:rotate-12 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
      <span className="hidden md:inline">Logout</span>
    </button>
  );
}
