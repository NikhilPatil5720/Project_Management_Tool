import React, { useEffect, useState } from 'react';
import { Draggable } from 'react-beautiful-dnd';
import { getSocket } from '../lib/socket';

export default function TaskCard({ task, projectId, onClick, index }) {
  const [currentTask, setCurrentTask] = useState(task);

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

    // Listen for real-time updates
    window.addEventListener('task-updated', handleTaskUpdate);
    window.addEventListener('assignment-updated', handleAssignmentUpdate);

    return () => {
      window.removeEventListener('task-updated', handleTaskUpdate);
      window.removeEventListener('assignment-updated', handleAssignmentUpdate);
    };
  }, [task._id]);

  return (
    <Draggable draggableId={String(task._id)} index={index} type="TASK">
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white dark:bg-gray-800 rounded-md p-3 shadow hover:shadow-lg transition-all duration-200 select-none ${
            snapshot.isDragging ? 'shadow-xl rotate-3 scale-105' : ''
          }`}
          onClick={() => onClick(currentTask)}
          style={{ ...provided.draggableProps.style }}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-gray-800 dark:text-gray-100">{currentTask.title}</h3>
            <div className="flex items-center space-x-2">
              {currentTask.priority && (
                <span className={`text-xs px-2 py-1 rounded ${
                  {
                    low: 'bg-gray-100 dark:bg-gray-600 text-gray-800 dark:text-gray-200',
                    medium: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
                    high: 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200',
                    urgent: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                  }[currentTask.priority]
                }`}>
                  {currentTask.priority.charAt(0).toUpperCase() + currentTask.priority.slice(1)}
                </span>
              )}
              {currentTask.status && (
                <span className={`text-xs px-2 py-1 rounded ${
                  {
                    todo: 'bg-gray-100 dark:bg-gray-600 text-gray-800 dark:text-gray-200',
                    in_progress: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
                    review: 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200',
                    done: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                  }[currentTask.status]
                }`}>
                  {currentTask.status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                </span>
              )}
            </div>
          </div>
          {currentTask.description && (
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-2 line-clamp-2">
              {currentTask.description}
            </p>
          )}
          {currentTask.attachments && currentTask.attachments.length > 0 && (
            <div className="flex items-center space-x-1 mb-2">
              <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              <span className="text-xs text-gray-500 dark:text-gray-400">{currentTask.attachments.length} attachment(s)</span>
            </div>
          )}
          {currentTask.assignees && currentTask.assignees.length > 0 && (
            <div className="flex items-center mt-2 space-x-1">
              <div className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium px-2.5 py-0.5 rounded-full flex items-center">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"></path>
                </svg>
                {currentTask.assignees[0].name}
              </div>
            </div>
          )}
          {currentTask.dueDate && (
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Due: {new Date(currentTask.dueDate).toLocaleDateString()}
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}
