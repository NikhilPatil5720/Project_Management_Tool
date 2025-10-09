// src/components/CreateTaskForm.jsx
import React, { useState } from 'react';
import { createTask } from '../lib/api';

export default function CreateTaskForm({ boardId, onCreated }) {
  const [title, setTitle] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await createTask(boardId, { title });
      onCreated(res.data);
      setTitle('');
      setIsExpanded(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="w-full p-3 text-gray-600 hover:text-gray-800 hover:bg-white/80 text-sm text-left rounded-xl transition-all duration-200 flex items-center space-x-2 border-2 border-dashed border-gray-200 hover:border-gray-300 group"
      >
        <div className="w-6 h-6 bg-gray-100 group-hover:bg-blue-100 rounded-lg flex items-center justify-center transition-colors">
          <svg className="w-4 h-4 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <span className="font-medium">Add a card</span>
      </button>
    );
  }

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-xl p-3 border border-white/30 shadow-lg">
      <form onSubmit={submit}>
        <textarea
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Enter a title for this card..."
          className="w-full p-3 border border-gray-200 rounded-xl text-sm bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none shadow-sm"
          rows="3"
          autoFocus
        />
        <div className="flex items-center space-x-2 mt-3">
          <button 
            type="submit"
            disabled={!title.trim()}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
          >
            Add card
          </button>
          <button
            type="button"
            onClick={() => {
              setIsExpanded(false);
              setTitle('');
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
