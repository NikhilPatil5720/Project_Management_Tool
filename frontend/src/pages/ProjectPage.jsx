import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext } from 'react-beautiful-dnd';
import { getProject, getBoards, createBoard, moveTask } from '../lib/api';
import Board from '../components/Board';
import CreateBoardForm from '../components/CreateBoardForm';
import DarkModeToggle from '../components/DarkModeToggle';
import { initSocket } from '../lib/socket';
import OnlineUsers from '../components/OnlineUsers';
import Notification from '../components/Notification';
import '../components/Notification.css';

export default function ProjectPage() {
  const { id: projectId } = useParams();
  const [project, setProject] = useState(null);
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [notification, setNotification] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, bRes] = await Promise.all([getProject(projectId), getBoards(projectId)]);
      setProject(pRes.data);
      setBoards(bRes.data || []);
    } catch (err) {
      console.error('Load project error', err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const showNotification = (message, type = 'info') => {
    console.log('Showing notification:', { message, type });
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  useEffect(() => {
    const socket = initSocket();
    
    function handleConnect() {
      console.log('Connected to socket, joining project:', projectId);
      socket.emit('join-project', projectId);
    }

    function handleUserJoined(data) {
      if (data.projectId === projectId) {
        setOnlineUsers(prev => new Set([...prev, data.userId]));
        showNotification('A new user joined the project', 'info');
      }
    }

    function handleUserLeft(data) {
      if (data.projectId === projectId) {
        setOnlineUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(data.userId);
          return newSet;
        });
      }
    }

    function handleTaskCreated(payload) {
      if (payload.projectId === projectId) {
        console.log('Task created:', payload);
        showNotification(`New task "${payload.task?.title}" created`, 'success');
        loadAll();
      }
    }

    function handleTaskUpdated(payload) {
      if (payload.projectId === projectId) {
        console.log('Task updated event received:', payload);
        if (payload.changes?.title) {
          showNotification(`Task "${payload.changes.title}" was updated`, 'info');
        } else if (payload.changes?.status) {
          showNotification(`Task status changed to ${payload.changes.status}`, 'info');
        } else {
          showNotification('Task was updated', 'info');
        }
        loadAll();
      }
    }

    function handleCommentAdded(payload) {
      if (payload.projectId === projectId) {
        console.log('New comment:', payload);
        showNotification(`New comment added to task "${payload.taskTitle || 'Unknown'}"`, 'info');
        loadAll();
      }
    }

    socket.on('connect', handleConnect);
    socket.on('user-joined', handleUserJoined);
    socket.on('user-left', handleUserLeft);
    socket.on('task-created', handleTaskCreated);
    socket.on('task-updated', handleTaskUpdated);
    socket.on('comment-added', handleCommentAdded);
    
    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    return () => {
      console.log('Leaving project:', projectId);
      socket.emit('leave-project', projectId);
      socket.off('connect', handleConnect);
      socket.off('user-joined', handleUserJoined);
      socket.off('user-left', handleUserLeft);
      socket.off('task-created', handleTaskCreated);
      socket.off('task-updated', handleTaskUpdated);
      socket.off('comment-added', handleCommentAdded);
    };
  }, [projectId, loadAll]);

  const handleBoardCreated = (board) => {
    setBoards(prev => [...prev, board]);
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId, type } = result;

    // No destination or dropped in same position
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return;
    }

    // Make sure we're dragging a task, not a board
    if (type === 'TASK') {
    try {
      // Call API to move task to new board
      await moveTask(draggableId, {
        toBoardId: String(destination.droppableId),
        position: destination.index
      });
      showNotification('Task moved successfully', 'success');
      // Reload boards to reflect the change
      setTimeout(() => {
        loadAll();
      }, 100); // A small delay to allow the drop animation to complete
    } catch (err) {
      console.error('Move task error', err);
      showNotification('Failed to move task', 'error');
    }
    }
  };

  if (loading) return <div className="p-6">Loading project…</div>;
  if (!project) return <div className="p-6 text-red-600">Project not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {notification && (
        <div className="fixed top-4 right-4 z-50">
          <Notification
            key={Date.now()}
            message={notification.message}
            type={notification.type}
            duration={3000}
            onClose={() => {
              console.log('Notification closed');
              setNotification(null);
            }}
          />
        </div>
      )}

      <div className="p-4 md:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.name}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">{project.description}</p>
            <button
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              onClick={() => {
                console.log('Test notification button clicked');
                showNotification('Test notification', 'info');
              }}
            >
              Test Notification
            </button>
          </div>
          <div className="flex items-center gap-3">
            <OnlineUsers users={onlineUsers} projectMembers={project?.members} />
            <DarkModeToggle />
          </div>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-6">
            {boards.map(board => (
              <Board
                key={board._id}
                board={board}
                projectId={projectId}
                onShowNotification={showNotification}
              />
            ))}

            <div className="min-w-[280px] p-3">
              <CreateBoardForm
                projectId={projectId}
                onCreated={(board) => {
                  handleBoardCreated(board);
                  showNotification(`Board "${board.name}" created successfully`, 'success');
                }}
              />
            </div>
          </div>
        </DragDropContext>
      </div>
    </div>
  );
}
