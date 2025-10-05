import React from 'react';
import { Link } from 'react-router-dom';
import { getUser, logout } from '../utils/auth';

export default function Layout({ children }){
  const user = getUser();
  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="font-semibold text-lg">PM Tool</Link>
          <nav className="space-x-4">
            {user ? (
              <>
                <span className="text-sm">{user.name || user.email}</span>
                <button className="ml-3 text-sm text-red-500" onClick={()=>{ logout(); window.location.href='/login'; }}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm">Login</Link>
                <Link to="/register" className="text-sm ml-3">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
