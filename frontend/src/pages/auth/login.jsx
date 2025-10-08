import React, { useState } from 'react';
import api from '../../lib/api';
import { saveAuth } from '../../utils/auth';
import { z } from 'zod';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export default function Login(){
  const [form, setForm] = useState({ email:'', password:'' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(e){
    e.preventDefault();
    setError(null);
    const parsed = LoginSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      const { token, user, role } = res.data; // Destructure role from response
      saveAuth(token, user, role); // Pass role to saveAuth
      window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Login</h2>
      {error && <div className="text-red-500 mb-3">{error}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input value={form.email} onChange={e=>setForm({...form, email:e.target.value})} placeholder="Email" className="w-full border p-2 rounded" />
        <input value={form.password} onChange={e=>setForm({...form, password:e.target.value})} placeholder="Password" type="password" className="w-full border p-2 rounded" />
        <button disabled={loading} className="w-full bg-green-600 text-white py-2 rounded">{loading ? 'Logging in...' : 'Login'}</button>
      </form>
    </div>
  );
}
