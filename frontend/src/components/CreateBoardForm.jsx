// src/components/CreateBoardForm.jsx
import React, { useState } from 'react';
import { createBoard } from '../lib/api';

export default function CreateBoardForm({ projectId, onCreated }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await createBoard(projectId, { name });
      onCreated && onCreated(res.data);
      setName('');
      setIsExpanded(false);
    } catch (err) { console.error(err); }
    setSaving(false);
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="w-full p-4 bg-white text-gray-600 hover:text-gray-900 text-sm font-medium text-left rounded-2xl transition-all duration-200 hover:bg-white/90 flex items-center space-x-2"
      >
        <svg className="w-5 h-5 bg-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        <span >Add another list</span>
      </button>
    );
  }

  return (
    <div className="p-4">
      <form onSubmit={submit}>
        <input
          value={name}
          onChange={e=>setName(e.target.value)}
          placeholder="Enter list title..."
          className="w-full p-3 border border-gray-200 rounded-xl mb-3 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium shadow-sm"
          autoFocus
        />
        <div className="flex items-center space-x-2">
          <button 
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {saving ? 'Adding...' : 'Add list'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsExpanded(false);
              setName('');
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
