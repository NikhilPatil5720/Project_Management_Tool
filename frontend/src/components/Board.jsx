import React, { useEffect, useState, useMemo } from 'react';
import { Droppable, Draggable } from 'react-beautiful-dnd';
import { getTasksForBoard, createTask, getProjectMembers, deleteBoard } from '../lib/api';
import TaskCard from './TaskCard';
import CreateTaskForm from './CreateTaskForm';
import TaskModal from './TaskModal';
import TaskFilters from './TaskFilters';

export default function Board({ board, projectId, onShowNotification, onBoardDeleted, index }) {
  const [tasks, setTasks] = useState([]);
  const [openTask, setOpenTask] = useState(null);
  const [projectMembers, setProjectMembers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const load = async () => {
    try {
      const res = await getTasksForBoard(board._id);
      setTasks(res.data || []);
    } catch (err) {
      console.error('load tasks', err);
      onShowNotification('Failed to load tasks', 'error');
    }
  };

  useEffect(() => { 
    load();
    // Load project members for assignee filter
    if (projectId) {
      getProjectMembers(projectId)
        .then(res => setProjectMembers(res.data || []))
        .catch(err => {
          console.error('load members', err);
          onShowNotification('Failed to load project members', 'error');
        });
    }
  }, [board._id, projectId]);

  const handleTaskCreated = (task) => setTasks(prev => [task, ...prev]);

  const handleTaskClick = (task) => setOpenTask(task);

  const handleDeleteBoard = async () => {
    if (!window.confirm(`Are you sure you want to delete the board "${board.name}"? This action cannot be undone.`)) {
      return;
    }
    
    try {
      await deleteBoard(board._id);
      onShowNotification(`Board "${board.name}" deleted successfully`, 'info');
      onBoardDeleted && onBoardDeleted(board._id);
      setShowDropdown(false);
    } catch (err) {
      console.error('Delete board error:', err);
      onShowNotification('Failed to delete board', 'error');
    }
  };

  // Filter tasks based on search query and filters
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Text search in title and description
      const searchMatch = !searchQuery || 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));

      // Priority filter
      const priorityMatch = !priorityFilter || task.priority === priorityFilter;

      // Status filter
      const statusMatch = !statusFilter || task.status === statusFilter;

      // Assignee filter
      const assigneeMatch = !assigneeFilter || 
        (task.assignees && task.assignees.some(assignee => assignee._id === assigneeFilter));

      return searchMatch && priorityMatch && statusMatch && assigneeMatch;
    });
  }, [tasks, searchQuery, priorityFilter, statusFilter, assigneeFilter]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest('.board-dropdown')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

  return (
    <Draggable draggableId={String(board._id)} index={index} type="BOARD">
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`flex-shrink-0 w-80 transition-all duration-300 ${
            snapshot.isDragging ? 'rotate-2 scale-105 z-50' : ''
          }`}
        >
          {/* Board Header */}
          <div className={`bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 ${
            snapshot.isDragging ? 'shadow-2xl ring-2 ring-blue-300' : ''
          }`}>
            <div 
              {...provided.dragHandleProps}
              className="p-4 cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 text-lg">{board.name}</h3>
                <div className="flex items-center space-x-2">
                  <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded-full">
                    {filteredTasks.length} tasks
                  </span>
                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      showFilters 
                        ? 'bg-blue-100 text-blue-600 shadow-inner' 
                        : 'hover:bg-gray-100 text-gray-600'
                    }`}
                    title="Toggle filters"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                  </button>
                  <div className="relative board-dropdown">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDropdown(!showDropdown);
                      }}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600" 
                      title="Board options"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                      </svg>
                    </button>
                    {showDropdown && (
                      <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <div className="py-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteBoard();
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete Board
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Filters */}
              {showFilters && (
                <div className="mb-4 p-3 bg-gray-50/50 rounded-xl border border-gray-200/50">
                  <TaskFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                priorityFilter={priorityFilter}
                onPriorityChange={setPriorityFilter}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                assigneeFilter={assigneeFilter}
                onAssigneeChange={setAssigneeFilter}
                projectMembers={projectMembers}
              />
            </div>
          )}
        </div>

            {/* Task List */}
            <Droppable droppableId={String(board._id)} type="TASK">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`px-4 pb-4 min-h-[120px] transition-all duration-300 ${
                    snapshot.isDraggingOver 
                      ? 'bg-blue-50/50 border-blue-200 rounded-b-2xl' 
                      : ''
                  }`}
                >
                  <div className="space-y-3">
                    {filteredTasks.map((task, taskIndex) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        projectId={projectId}
                        onClick={handleTaskClick}
                        index={taskIndex}
                      />
                    ))}
                    {provided.placeholder}
                  </div>

                  {/* Add Card Form */}
                  <div className="mt-3">
                    <CreateTaskForm
                      boardId={board._id}
                      onCreated={(task) => {
                        handleTaskCreated(task);
                        onShowNotification(`Task "${task.title}" created successfully`, 'success');
                      }}
                    />
                  </div>
                </div>
              )}
            </Droppable>
          </div>

          {/* Task Modal */}
          {openTask && (
            <TaskModal
              task={openTask}
              onClose={() => setOpenTask(null)}
              onUpdated={(updatedTask) => {
                load();
                onShowNotification(`Task "${updatedTask.title}" updated successfully`, 'success');
              }}
              onDeleted={(deletedTask) => {
                load();
                onShowNotification(`Task "${deletedTask.title}" deleted`, 'info');
              }}
              onCommentAdded={() => {
                onShowNotification('Comment added successfully', 'success');
              }}
              onShowNotification={onShowNotification}
              projectId={projectId}
            />
          )}
        </div>
      )}
    </Draggable>
  );
}
