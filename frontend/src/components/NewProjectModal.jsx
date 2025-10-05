import React, { useState } from 'react';
import { z } from 'zod';
import { createProject } from '../lib/api';
import { getSocket } from '../lib/socket';

const ProjectSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().max(500).optional()
});

export default function NewProjectModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function submit(e) {
    e.preventDefault();
    setError(null);
    const parsed = ProjectSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    try {
      const res = await createProject(parsed.data);
      const project = res.data;
      // notify parent
      onCreated && onCreated(project);

      // Emit socket event locally (server should also emit to others)
      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit('project:create', project);
      }

      setForm({ name: '', description: '' });
      onClose && onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <form onSubmit={submit} className="bg-white p-6 rounded shadow max-w-md w-full">
        <h3 className="text-lg font-semibold mb-3">Create new project</h3>
        {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
        <input
          value={form.name}
          onChange={e => setForm({...form, name: e.target.value})}
          placeholder="Project name"
          className="w-full border p-2 rounded mb-2"
          required
        />
        <textarea
          value={form.description}
          onChange={e => setForm({...form, description: e.target.value})}
          placeholder="Short description (optional)"
          className="w-full border p-2 rounded mb-3"
          rows={4}
        />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-1 rounded border">Cancel</button>
          <button type="submit" disabled={loading} className="px-3 py-1 bg-blue-600 text-white rounded">
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  );
}
