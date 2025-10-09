import React, { useEffect, useState } from 'react';
import { Draggable } from 'react-beautiful-dnd';
import { getSocket } from '../lib/socket';
import { getComments } from '../lib/api';

export default function TaskCard({ task, projectId, onClick, index }) {
  const [currentTask, setCurrentTask] = useState(task);
  const [commentCount, setCommentCount] = useState(0);

  // Fetch comment count for this task
  const fetchCommentCount = async () => {
    try {
      const res = await getComments(task._id);
      setCommentCount(res.data.length || 0);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
      setCommentCount(0);
    }
  };

  useEffect(() => {
    setCurrentTask(task);
    fetchCommentCount();
  }, [task]);

  useEffect(() => {
    console.log('Task Data:', currentTask);
    const handleTaskUpdate = (event) => {
      const { taskId, changes } = event.detail;
      if (taskId === task._id) {
        setCurrentTask(prev => ({ ...prev, ...changes }));
      }
    };

    const handleAssignmentUpdate = (event) => {
      const { taskId, assignees } = event.detail;
      if (taskId === task._id) {
        setCurrentTask(prev => ({ ...prev, assignees }));
      }
    };

    // Listen for comment updates
    const handleCommentUpdate = (event) => {
      const { taskId } = event.detail;
      if (taskId === task._id) {
        fetchCommentCount(); // Refresh comment count
      }
    };

    // Listen for real-time updates
    window.addEventListener('task-updated', handleTaskUpdate);
    window.addEventListener('assignment-updated', handleAssignmentUpdate);
    window.addEventListener('comment-added', handleCommentUpdate);
    window.addEventListener('comment-deleted', handleCommentUpdate);

    return () => {
      window.removeEventListener('task-updated', handleTaskUpdate);
      window.removeEventListener('assignment-updated', handleAssignmentUpdate);
      window.removeEventListener('comment-added', handleCommentUpdate);
      window.removeEventListener('comment-deleted', handleCommentUpdate);
    };
  }, [task._id, fetchCommentCount]);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'from-red-500 to-red-600';
      case 'high': return 'from-orange-500 to-orange-600';
      case 'medium': return 'from-yellow-500 to-yellow-600';
      case 'low': return 'from-blue-500 to-blue-600';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-700 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'todo': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'in-progress': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'review': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'done': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'todo': return 'To Do';
      case 'in-progress': return 'In Progress';
      case 'review': return 'Review';
      case 'done': return 'Done';
      default: return 'Unknown';
    }
  };

  const isOverdue = currentTask.dueDate && new Date(currentTask.dueDate) < new Date();

  return (
    <Draggable draggableId={String(task._id)} index={index} type="TASK">
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white/90 backdrop-blur-xl rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer border border-white/20 group ${
            snapshot.isDragging ? 'shadow-2xl transform rotate-2 scale-105 bg-white' : 'hover:scale-102'
          }`}
          onClick={() => onClick(currentTask)}
          style={{ ...provided.draggableProps.style }}
        >
          {/* Priority gradient indicator */}
          {currentTask.priority && (
            <div className={`h-1.5 w-full rounded-t-xl bg-gradient-to-r ${getPriorityColor(currentTask.priority)}`} />
          )}

          <div className="p-4">
            {/* Priority badge and labels */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex flex-wrap gap-2">
                {currentTask.priority && (
                  <span className={`px-2 py-1 text-xs font-medium rounded-lg border ${getPriorityBadgeColor(currentTask.priority)}`}>
                    {currentTask.priority.charAt(0).toUpperCase() + currentTask.priority.slice(1)}
                  </span>
                )}
                {currentTask.status && (
                  <span className={`px-2 py-1 text-xs font-medium rounded-lg border ${getStatusColor(currentTask.status)}`}>
                    {getStatusLabel(currentTask.status)}
                  </span>
                )}
                {currentTask.labels && currentTask.labels.slice(0, 2).map((label, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs rounded-lg text-white font-medium"
                    style={{ 
                      background: `linear-gradient(135deg, hsl(${(label.length * 30) % 360}, 70%, 50%), hsl(${(label.length * 30 + 60) % 360}, 70%, 60%))`
                    }}
                  >
                    {label}
                  </span>
                ))}
                {currentTask.labels && currentTask.labels.length > 2 && (
                  <span className="px-2 py-1 text-xs rounded-lg bg-gray-100 text-gray-600 font-medium border border-gray-200">
                    +{currentTask.labels.length - 2}
                  </span>
                )}
              </div>
            </div>

            {/* Task Title */}
            <h4 className="text-base font-bold text-gray-900 mb-2 leading-tight group-hover:text-blue-700 transition-colors">
              {currentTask.title}
            </h4>

            {/* Task Description */}
            {currentTask.description && (
              <p className="text-sm text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                {currentTask.description}
              </p>
            )}

            {/* Bottom section */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              {/* Left side - Metadata */}
              <div className="flex items-center space-x-3">
                {/* Due Date */}
                {currentTask.dueDate && (
                  <div className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-medium border ${
                    isOverdue 
                      ? 'bg-red-50 text-red-700 border-red-200' 
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>
                      {new Date(currentTask.dueDate).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                )}

                {/* Attachments & Comments */}
                <div className="flex items-center space-x-2">
                  {currentTask.attachments && currentTask.attachments.length > 0 && (
                    <div className="flex items-center space-x-1 text-gray-500 bg-gray-50 px-2 py-1 rounded-lg">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      <span className="text-xs font-medium">{currentTask.attachments.length}</span>
                    </div>
                  )}

                  <div className="flex items-center space-x-1 text-gray-500 bg-gray-50 px-2 py-1 rounded-lg">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span className="text-xs font-medium">{commentCount}</span>
                  </div>
                </div>
              </div>

              {/* Right side - Assignees */}
              {currentTask.assignees && currentTask.assignees.length > 0 && (
                <div className="flex -space-x-2">
                  {currentTask.assignees.slice(0, 3).map((assignee, index) => (
                    <div
                      key={assignee._id}
                      className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-white shadow-lg transform hover:scale-110 transition-transform"
                      style={{ 
                        background: `linear-gradient(135deg, hsl(${(assignee.name?.charCodeAt(0) || 0) * 30 % 360}, 70%, 50%), hsl(${(assignee.name?.charCodeAt(0) || 0) * 30 + 60 % 360}, 70%, 60%))`,
                        zIndex: 3 - index
                      }}
                      title={assignee.name || assignee.email}
                    >
                      {(assignee.name || assignee.email || 'U').charAt(0).toUpperCase()}
                    </div>
                  ))}
                  {currentTask.assignees.length > 3 && (
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-gradient-to-r from-gray-400 to-gray-500 flex items-center justify-center text-xs font-bold text-white shadow-lg">
                      +{currentTask.assignees.length - 3}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
