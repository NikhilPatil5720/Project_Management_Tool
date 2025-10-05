import React, { useEffect, useState, useMemo } from 'react';
import { Droppable } from 'react-beautiful-dnd';
import { getTasksForBoard, createTask, getProjectMembers } from '../lib/api';
import TaskCard from './TaskCard';
import CreateTaskForm from './CreateTaskForm';
import TaskModal from './TaskModal';
import TaskFilters from './TaskFilters';

export default function Board({ board, projectId, onShowNotification }) {
  const [tasks, setTasks] = useState([]);
  const [openTask, setOpenTask] = useState(null);
  const [projectMembers, setProjectMembers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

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

  return (
    <div className="bg-slate-100 dark:bg-gray-800 p-3 rounded min-w-[280px] min-h-[400px] flex flex-col transition-colors duration-200">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-semibold text-gray-900 dark:text-white">{board.name}</h4>
        <span className="text-xs text-slate-500 dark:text-gray-400">
          {filteredTasks.length} / {tasks.length}
        </span>
      </div>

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

      <Droppable droppableId={String(board._id)} type="TASK">
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 space-y-2 min-h-[200px] transition-colors duration-200 ${
              snapshot.isDraggingOver ? 'bg-blue-50 dark:bg-blue-900/20' : ''
            }`}
            style={{ minHeight: '200px' }}
          >
            {filteredTasks.map((task, index) => (
              <TaskCard
                key={task._id}
                task={task}
                projectId={projectId}
                onClick={handleTaskClick}
                index={index}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      <CreateTaskForm
        boardId={board._id}
        onCreated={(task) => {
          handleTaskCreated(task);
          onShowNotification(`Task "${task.title}" created successfully`, 'success');
        }}
      />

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
  );
}








{/* Drag and drop comments removed as they're now implemented above */}
