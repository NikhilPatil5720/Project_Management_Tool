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
    if (!projectId) return;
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
  }, [task._id, projectId]);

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
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-white rounded shadow p-6 z-10">
        <div className="flex justify-between items-start mb-4">
          <div>
            {editingTitle ? (
              <div className="flex gap-2 items-center mb-2">
                <input
                  className="border p-1 rounded flex-1"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
                <button onClick={saveTitle} className="bg-blue-600 text-white px-3 py-1 rounded">Save</button>
                <button onClick={() => { setTitle(task.title); setEditingTitle(false); }} className="px-3 py-1">Cancel</button>
              </div>
            ) : (
              <h2 className="text-xl font-bold mb-2">
                {task.title}
                <button onClick={() => setEditingTitle(true)} className="ml-2 text-sm text-blue-600">Edit</button>
              </h2>
            )}

            {editingDescription ? (
              <div className="flex gap-2 items-start mt-2">
                <textarea
                  className="border p-1 rounded flex-1"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                />
                <div className="flex flex-col gap-1">
                  <button onClick={saveDescription} className="bg-blue-600 text-white px-3 py-1 rounded">Save</button>
                  <button onClick={() => { setDescription(task.description); setEditingDescription(false); }} className="px-3 py-1">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-500">
                {description || 'No description'}
                <button onClick={() => setEditingDescription(true)} className="ml-2 text-sm text-blue-600">Edit</button>
              </div>
            )}

            {editingDueDate ? (
              <div className="flex gap-2 items-center mt-2">
                <input
                  type="datetime-local"
                  className="border p-1 rounded"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                />
                <button onClick={saveDueDate} className="bg-blue-600 text-white px-3 py-1 rounded">Save</button>
                <button onClick={() => { setDueDate(task.dueDate); setEditingDueDate(false); }} className="px-3 py-1">Cancel</button>
              </div>
            ) : (
              <div className="text-sm text-slate-500 mt-2">
                Due: {task.dueDate ? new Date(task.dueDate).toLocaleString() : 'No due date'}
                <button onClick={() => setEditingDueDate(true)} className="ml-2 text-sm text-blue-600">Edit</button>
              </div>
            )}

            {/* Assignees Section */}
            <div className="mt-4">
              <h3 className="font-medium mb-2">Assignees</h3>
              {loadingMembers ? (
                <div className="text-sm text-slate-500">Loading members...</div>
              ) : (
                <div className="space-y-2">
                  {projectMembers.map(member => (
                    <label key={member._id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedAssignees.includes(member._id)}
                        onChange={() => handleAssigneeChange(member._id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{member.name || member.email}</span>
                    </label>
                  ))}
                  {projectMembers.length === 0 && (
                    <div className="text-sm text-slate-500">No project members found</div>
                  )}
                </div>
              )}
            </div>

            {/* Priority and Status Section */}
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium mb-2">Priority</h3>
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
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <h3 className="font-medium mb-2">Status</h3>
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
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>

            {/* Attachments Section */}
            <div className="mt-4">
              <h3 className="font-medium mb-2">Attachments</h3>
              <div className="space-y-2">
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
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {uploading && <div className="text-sm text-slate-500">Uploading...</div>}
                
                {attachments.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {attachments.map((attachment, index) => (
                      <div key={index} className="flex items-center justify-between bg-slate-50 p-2 rounded">
                        <div className="flex items-center">
                          <svg className="w-4 h-4 text-slate-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                          </svg>
                          <span className="text-sm text-slate-900">{attachment.fileName}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <a
                            href={attachment.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:text-blue-800"
                          >
                            Download
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="text-right">
            <button onClick={onClose} className="text-slate-600">Close</button>
            <button onClick={handleDeleteTask} className="ml-3 text-sm text-red-600">Delete</button>
          </div>
        </div>

        <hr className="my-4" />

        <div>
          <h3 className="font-medium mb-2">Comments</h3>
          {loadingComments ? <div className="text-sm">Loading comments…</div> : (
            <div className="space-y-3 max-h-56 overflow-y-auto mb-3">
              {comments.length === 0 && <div className="text-sm text-slate-500">No comments yet</div>}
              {comments.map(c => (
                <div key={c._id} className="p-2 bg-slate-50 rounded">
                  <div className="text-sm font-medium">{c.author?.name || c.author?.email || 'Unknown'}</div>
                  <div className="text-sm">{c.message}</div>
                  <div className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={submitComment} className="flex gap-2">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Write a comment…"
              className="flex-1 p-2 border rounded"
            />
            <button className="px-3 py-1 bg-green-600 text-white rounded">Send</button>
          </form>
        </div>
      </div>
    </div>
  );
}
