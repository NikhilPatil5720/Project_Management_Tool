// src/components/CreateTaskForm.jsx
import React, { useState } from 'react';
import { createTask } from '../lib/api';

export default function CreateTaskForm({ boardId, onCreated }) {
  const [title, setTitle] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await createTask(boardId, { title });
      onCreated(res.data);
      setTitle('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={submit} className="mt-2">
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="New Task"
        className="border border-gray-300 dark:border-gray-600 p-2 rounded w-full text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400"
      />
    </form>
  );
}
