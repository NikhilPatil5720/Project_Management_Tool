import React, { useEffect, useState } from 'react';
import { getComments, addComment, updateTask, getProjectMembers } from '../lib/api';
import api from '../lib/api';

export default function TaskModal({ 
  task, 
  onClose, 
  onUpdated, 
  onDeleted,
  onCommentAdded,
  onShowNotification,
  projectId 
}) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [projectMembers, setProjectMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [selectedAssignees, setSelectedAssignees] = useState(task.assignees?.map(a => a._id) || []);

  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(task.title);
  
  const [editingDescription, setEditingDescription] = useState(false);
  const [description, setDescription] = useState(task.description || '');

  const [editingDueDate, setEditingDueDate] = useState(false);
  const [dueDate, setDueDate] = useState(task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : '');
  
  const [priority, setPriority] = useState(task.priority || 'medium');
  const [status, setStatus] = useState(task.status || 'todo');
  const [attachments, setAttachments] = useState(task.attachments || []);
  const [uploading, setUploading] = useState(false);

  const loadComments = async () => {
    setLoadingComments(true);
    try {
      const res = await getComments(task._id);
      setComments(res.data || []);
    } catch (err) {
      console.error('load comments', err);
      onShowNotification('Failed to load comments', 'error');
    } finally {
      setLoadingComments(false);
    }
  };

  const loadMembers = async () => {
    setLoadingMembers(true);
    try {
      const res = await getProjectMembers(projectId);
      setProjectMembers(res.data || []);
    } catch (err) {
      console.error('load members', err);
      onShowNotification('Failed to load project members', 'error');
    } finally {
      setLoadingMembers(false);
    }
  };

  useEffect(() => { 
    loadComments();
    loadMembers();
  }, [task._id]);

  const submitComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await addComment(task._id, { message: text });
      setComments(prev => [...prev, res.data]);
      setText('');
      onShowNotification('Comment added successfully', 'success');
      onCommentAdded && onCommentAdded(res.data);
    } catch (err) { 
      console.error(err);
      onShowNotification('Failed to add comment', 'error');
    }
  };

  const saveTitle = async () => {
    try {
      const updatedTask = await updateTask(task._id, { title });
      setEditingTitle(false);
      onShowNotification('Task title updated successfully', 'success');
      onUpdated && onUpdated(updatedTask.data);
    } catch (err) { 
      console.error(err);
      onShowNotification('Failed to update task title', 'error');
    }
  };

  const saveDescription = async () => {
    try {
      const updatedTask = await updateTask(task._id, { description });
      setEditingDescription(false);
      onShowNotification('Task description updated successfully', 'success');
      onUpdated && onUpdated(updatedTask.data);
    } catch (err) {
      console.error(err);
      onShowNotification('Failed to update task description', 'error');
    }
  };

  const saveDueDate = async () => {
    try {
      const updatedTask = await updateTask(task._id, { dueDate });
      setEditingDueDate(false);
      onShowNotification('Due date updated successfully', 'success');
      onUpdated && onUpdated(updatedTask.data);
    } catch (err) {
      console.error(err);
      onShowNotification('Failed to update due date', 'error');
    }
  };

  const handleAssigneeChange = async (userId) => {
    const newAssignees = selectedAssignees.includes(userId)
      ? selectedAssignees.filter(id => id !== userId)
      : [...selectedAssignees, userId];
    
    setSelectedAssignees(newAssignees);
    
    try {
      const updatedTask = await updateTask(task._id, { assignees: newAssignees });
      onShowNotification('Task assignments updated successfully', 'success');
      onUpdated && onUpdated(updatedTask.data);
    } catch (err) {
      console.error(err);
      onShowNotification('Failed to update task assignments', 'error');
      // Revert the change in UI
      setSelectedAssignees(task.assignees?.map(a => a._id) || []);
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      onShowNotification('Task deleted successfully', 'info');
      onDeleted && onDeleted(task);
      onClose();
    } catch (err) {
      console.error(err);
      onShowNotification('Failed to delete task', 'error');
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-4xl bg-white/90 backdrop-blur-lg border border-white/20 rounded-3xl shadow-2xl p-8 z-10 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div className="flex-1">
            {editingTitle ? (
              <div className="flex gap-3 items-center mb-4">
                <input
                  className="border border-gray-200 p-3 rounded-xl flex-1 text-xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/50 backdrop-blur-sm"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Task title"
                />
                <button onClick={saveTitle} className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg">Save</button>
                <button onClick={() => { setTitle(task.title); setEditingTitle(false); }} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">Cancel</button>
              </div>
            ) : (
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-2xl font-bold text-gray-800">
                  {task.title}
                </h2>
                <button onClick={() => setEditingTitle(true)} className="text-blue-600 hover:text-blue-700 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              </div>
            )}

            {editingDescription ? (
              <div className="flex gap-3 items-start mb-4">
                <textarea
                  className="border border-gray-200 p-3 rounded-xl flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/50 backdrop-blur-sm"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Add a description..."
                />
                <div className="flex flex-col gap-2">
                  <button onClick={saveDescription} className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg">Save</button>
                  <button onClick={() => { setDescription(task.description); setEditingDescription(false); }} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="mb-4 p-3 bg-gray-50/50 rounded-xl">
                <div className="flex items-start justify-between">
                  <p className="text-gray-700 flex-1">
                    {description || 'No description added yet'}
                  </p>
                  <button onClick={() => setEditingDescription(true)} className="text-blue-600 hover:text-blue-700 transition-colors ml-3">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Due Date */}
            <div className="mb-6">
              {editingDueDate ? (
                <div className="flex gap-3 items-center">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm font-medium text-gray-700">Due:</span>
                  </div>
                  <input
                    type="datetime-local"
                    className="border border-gray-200 p-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/50 backdrop-blur-sm"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                  />
                  <button onClick={saveDueDate} className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg">Save</button>
                  <button onClick={() => { setDueDate(task.dueDate); setEditingDueDate(false); }} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">Cancel</button>
                </div>
              ) : (
                <div className="flex items-center gap-2 p-3 bg-gray-50/50 rounded-xl">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">Due:</span>
                  <span className="text-gray-600">
                    {task.dueDate ? new Date(task.dueDate).toLocaleString() : 'No due date'}
                  </span>
                  <button onClick={() => setEditingDueDate(true)} className="text-blue-600 hover:text-blue-700 transition-colors ml-auto">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 ml-6">
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700 transition-colors p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <button onClick={handleDeleteTask} className="text-red-500 hover:text-red-700 transition-colors p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Assignees Section */}
            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <h3 className="font-semibold text-gray-800">Assignees</h3>
              </div>
              {loadingMembers ? (
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  Loading users...
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {projectMembers.map(member => (
                    <label key={member._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50/50 transition-colors cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedAssignees.includes(member._id)}
                        onChange={() => handleAssigneeChange(member._id)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-2"
                      />
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                        {(member.name || member.email).charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-700 font-medium">{member.name || member.email}</span>
                        <span className="text-xs text-blue-600">Project Member</span>
                      </div>
                    </label>
                  ))}
                  {projectMembers.length === 0 && (
                    <div className="text-sm text-gray-500 text-center py-4">No project members found</div>
                  )}
                </div>
              )}
            </div>

            {/* Priority and Status Section */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
                <div className="flex items-center gap-2 mb-4">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5T6.5 15a2.5 2.5 0 002.5 2.5z" />
                  </svg>
                  <h3 className="font-semibold text-gray-800">Priority</h3>
                </div>
                <select
                  value={priority}
                  onChange={async (e) => {
                    const newPriority = e.target.value;
                    setPriority(newPriority);
                    try {
                      const updatedTask = await updateTask(task._id, { priority: newPriority });
                      onShowNotification('Priority updated successfully', 'success');
                      onUpdated && onUpdated(updatedTask.data);
                    } catch (err) {
                      console.error(err);
                      onShowNotification('Failed to update priority', 'error');
                      setPriority(task.priority);
                    }
                  }}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/50 backdrop-blur-sm text-gray-700"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
                <div className="flex items-center gap-2 mb-4">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-semibold text-gray-800">Status</h3>
                </div>
                <select
                  value={status}
                  onChange={async (e) => {
                    const newStatus = e.target.value;
                    setStatus(newStatus);
                    try {
                      const updatedTask = await updateTask(task._id, { status: newStatus });
                      onShowNotification('Status updated successfully', 'success');
                      onUpdated && onUpdated(updatedTask.data);
                    } catch (err) {
                      console.error(err);
                      onShowNotification('Failed to update status', 'error');
                      setStatus(task.status);
                    }
                  }}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/50 backdrop-blur-sm text-gray-700"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Attachments Section */}
            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                <h3 className="font-semibold text-gray-800">Attachments</h3>
              </div>
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="file"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      setUploading(true);
                      const formData = new FormData();
                      formData.append('file', file);

                      try {
                        const response = await api.uploadTaskAttachment(task._id, formData);
                        setAttachments(prev => [...prev, response.data]);
                        onShowNotification('File uploaded successfully', 'success');
                        onUpdated && onUpdated({ ...task, attachments: [...attachments, response.data] });
                      } catch (error) {
                        console.error(error);
                        onShowNotification('Failed to upload file', 'error');
                      } finally {
                        setUploading(false);
                      }
                    }}
                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 file:transition-colors cursor-pointer"
                  />
                  {uploading && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center">
                      <div className="flex items-center gap-2 text-blue-600">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="text-sm">Uploading...</span>
                      </div>
                    </div>
                  )}
                </div>
                
                {attachments.length > 0 && (
                  <div className="space-y-3">
                    {attachments.map((attachment, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50/50 p-3 rounded-xl border border-gray-200/50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                          </div>
                          <span className="text-sm font-medium text-gray-800">{attachment.fileName}</span>
                        </div>
                        <a
                          href={attachment.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                        >
                          Download
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Comments Section */}
            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <h3 className="font-semibold text-gray-800">Comments</h3>
              </div>
              
              {loadingComments ? (
                <div className="text-sm text-gray-500 flex items-center gap-2 py-4">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  Loading comments...
                </div>
              ) : (
                <div className="space-y-4 max-h-64 overflow-y-auto mb-4">
                  {comments.length === 0 && (
                    <div className="text-sm text-gray-500 text-center py-8">No comments yet. Start the conversation!</div>
                  )}
                  {comments.map(c => (
                    <div key={c._id} className="bg-gray-50/50 rounded-xl p-4 border border-gray-200/50">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                          {(c.author?.name || c.author?.email || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-800">{c.author?.name || c.author?.email || 'Unknown'}</div>
                          <div className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-700 ml-11">{c.message}</div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={submitComment} className="flex gap-3">
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/50 backdrop-blur-sm"
                />
                <button className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 transition-all shadow-lg font-medium">
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
