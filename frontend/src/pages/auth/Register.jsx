import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { saveAuth } from '../../utils/auth';
import { z } from 'zod';

const RegisterSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});

export default function Register(){
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(e){
    e.preventDefault();
    setError(null);
    const parsed = RegisterSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      const { token, user, role } = res.data;
      saveAuth(token, user, role);
      window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-white to-purple-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and branding */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center border border-gray-200">
              <svg className="w-6 h-6 text-gray-700 font-bold" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
              </svg>
            </div>
            <span className="text-gray-800 text-2xl font-bold tracking-tight">ProjectFlow</span>
          </div>
          <h1 className="text-gray-700 text-lg font-medium">Sign up for your account</h1>
        </div>

        {/* Register form */}
        <div className="bg-white/70 backdrop-blur-lg border border-white/20 rounded-2xl shadow-2xl p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm">
              {error}
            </div>
          )}
          
          <form onSubmit={submit} className="space-y-5">
            <div>
              <input 
                value={form.name} 
                onChange={e=>setForm({...form, name:e.target.value})} 
                placeholder="Enter full name" 
                className="w-full border border-gray-200 p-4 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/50 backdrop-blur-sm"
              />
            </div>
            
            <div>
              <input 
                value={form.email} 
                onChange={e=>setForm({...form, email:e.target.value})} 
                placeholder="Enter email" 
                type="email"
                className="w-full border border-gray-200 p-4 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/50 backdrop-blur-sm"
              />
            </div>
            
            <div>
              <input 
                value={form.password} 
                onChange={e=>setForm({...form, password:e.target.value})} 
                placeholder="Create password" 
                type="password" 
                className="w-full border border-gray-200 p-4 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/50 backdrop-blur-sm"
              />
              <p className="text-xs text-gray-500 mt-2 ml-1">Must be at least 6 characters</p>
            </div>
            
            <button 
              disabled={loading} 
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {loading ? 'Creating account...' : 'Continue'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium transition-colors">
                Log in
              </Link>
            </p>
          </div>

          {/* Terms */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              By signing up, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-gray-600 text-sm">
            © 2024 ProjectFlow. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
