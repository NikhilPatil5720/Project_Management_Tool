// src/components/CreateBoardForm.jsx
import React, { useState } from 'react';
import { createBoard } from '../lib/api';

export default function CreateBoardForm({ projectId, onCreated }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await createBoard(projectId, { name });
      onCreated && onCreated(res.data);
      setName('');
    } catch (err) { console.error(err); }
    setSaving(false);
  };

  return (
    <form onSubmit={submit} className="bg-white dark:bg-gray-800 p-3 rounded shadow-sm transition-colors duration-200">
      <input
        value={name}
        onChange={e=>setName(e.target.value)}
        placeholder="New board name"
        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded mb-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:focus:ring-indigo-400"
      />
      <button className="w-full py-2 bg-indigo-600 dark:bg-indigo-700 text-white rounded hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors duration-200">
        {saving ? 'Creating…' : 'Create board'}
      </button>
    </form>
  );
}
