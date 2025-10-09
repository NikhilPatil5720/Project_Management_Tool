import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext } from 'react-beautiful-dnd';
import { getProject, getBoards, createBoard, moveTask, getUserProfile } from '../lib/api';
import Board from '../components/Board';
import CreateBoardForm from '../components/CreateBoardForm';
import DarkModeToggle from '../components/DarkModeToggle';
import MemberManagementModal from '../components/MemberManagementModal';
import { initSocket } from '../lib/socket';
import OnlineUsers from '../components/OnlineUsers';
import Notification from '../components/Notification';
import { getToken } from '../utils/auth';
import '../components/Notification.css';

export default function ProjectPage() {
  const { id: projectId } = useParams();
  const [project, setProject] = useState(null);
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [notification, setNotification] = useState(null);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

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

  const loadCurrentUser = useCallback(async () => {
    try {
      const res = await getUserProfile();
      setCurrentUser(res.data);
    } catch (err) {
      console.error('Error loading user profile:', err);
    }
  }, []);

  useEffect(() => { 
    loadAll(); 
    loadCurrentUser();
  }, [loadAll, loadCurrentUser]);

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

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-gray-600 font-medium">Loading project...</p>
      </div>
    </div>
  );
  
  if (!project) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-red-800 font-semibold">Project not found</h3>
            <p className="text-red-600 text-sm">The project you're looking for doesn't exist or has been deleted.</p>
          </div>
        </div>
      </div>
    </div>
  );

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    // No destination or dropped in same position
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return;
    }

    try {
      // Call API to move task to new board
      await moveTask(draggableId, { boardId: destination.droppableId });
      showNotification('Task moved successfully', 'success');
      // Reload boards to reflect the change
      loadAll();
    } catch (err) {
      console.error('Move task error', err);
      showNotification('Failed to move task', 'error');
    }
  };

  return (
    <div className="min-h-screen">
      {notification && (
        <div className="fixed top-20 right-4 z-50">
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

      {/* Project Header */}
      <div className="px-6 py-4 bg-white/80 backdrop-blur-xl border-b border-white/20 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                {project.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                {project.description && (
                  <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                )}
              </div>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
                </svg>
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <OnlineUsers users={onlineUsers} projectMembers={project?.members} />
            <button 
              onClick={() => setShowMemberModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Invite Team
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Board Content */}
      <div className="h-[calc(100vh-100px)] overflow-x-auto bg-gray-50">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 p-6 min-h-full">
            {boards.map(board => (
              <Board
                key={board._id}
                board={board}
                projectId={projectId}
                onShowNotification={showNotification}
              />
            ))}

            {/* Add List Button */}
            <div className="flex-shrink-0 w-80">
              <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg hover:bg-white/80 transition-all duration-200">
                <CreateBoardForm
                  projectId={projectId}
                  onCreated={(board) => {
                    handleBoardCreated(board);
                    showNotification(`Board "${board.name}" created successfully`, 'success');
                  }}
                />
              </div>
            </div>
          </div>
        </DragDropContext>
      </div>

      {/* Member Management Modal */}
      <MemberManagementModal
        projectId={projectId}
        isOpen={showMemberModal}
        onClose={() => setShowMemberModal(false)}
        onShowNotification={showNotification}
        currentUser={currentUser}
      />
    </div>
  );
}
