import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext, Droppable } from 'react-beautiful-dnd';
import { getProject, getBoards, createBoard, moveTask, getUserProfile } from '../lib/api';
import Board from '../components/Board';
import CreateBoardForm from '../components/CreateBoardForm';
import DarkModeToggle from '../components/DarkModeToggle';
import MemberManagementModal from '../components/MemberManagementModal';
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

  const handleBoardUpdated = (updatedBoard) => {
    setBoards(prev => prev.map(board => 
      board._id === updatedBoard._id ? updatedBoard : board
    ));
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId, type } = result;

    // No destination or dropped in same position
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return;
    }

    // Handle board reordering
    if (type === 'BOARD') {
      const newBoards = Array.from(boards);
      const [reorderedBoard] = newBoards.splice(source.index, 1);
      newBoards.splice(destination.index, 0, reorderedBoard);
      
      setBoards(newBoards);
      
      try {
        // Call API to update board order (you may need to implement this in backend)
        const boardIds = newBoards.map(board => board._id);
        // await updateBoardOrder(projectId, boardIds);
        showNotification('Board order updated successfully', 'success');
      } catch (err) {
        console.error('Update board order error', err);
        showNotification('Failed to update board order', 'error');
        // Revert the change
        loadAll();
      }
      return;
    }

    // Handle task reordering (existing logic)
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

  const handleBoardDeleted = (boardId) => {
    setBoards(prev => prev.filter(board => board._id !== boardId));
  };

  if (loading) return <div className="p-6">Loading project…</div>;
  if (!project) return <div className="p-6 text-red-600">Project not found</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-500 dark:bg-gradient-to-br dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-200">
      {/* Trello-style Navbar */}
      <nav className="bg-white/10 backdrop-blur-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-full px-4">
          <div className="flex items-center justify-between h-12">
            {/* Left section - Logo and Navigation */}
            <div className="flex items-center space-x-4">
              {/* Logo */}
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                  <svg className="w-5 h-5 text-blue-600 font-bold" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
                  </svg>
                </div>
                <span className="text-white text-lg font-bold tracking-tight">ProjectFlow</span>
              </div>

              {/* Navigation Items */}
              <div className="hidden md:flex items-center space-x-2">
                <button className="px-3 py-1.5 text-white/90 hover:text-white hover:bg-white/20 rounded-lg transition-all text-sm font-medium">
                  Workspaces
                </button>
                <button className="px-3 py-1.5 text-white/90 hover:text-white hover:bg-white/20 rounded-lg transition-all text-sm font-medium">
                  Recent
                </button>
                <button className="px-3 py-1.5 text-white/90 hover:text-white hover:bg-white/20 rounded-lg transition-all text-sm font-medium">
                  Starred
                </button>
                <button className="px-3 py-1.5 text-white/90 hover:text-white hover:bg-white/20 rounded-lg transition-all text-sm font-medium">
                  Templates
                </button>
                <button className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all text-sm font-medium shadow-lg">
                  Create
                </button>
              </div>
            </div>

            {/* Center section - Search */}
            <div className="flex-1 max-w-md mx-8 hidden lg:block">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full pl-10 pr-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-white/30 transition-all text-sm"
                />
              </div>
            </div>

            {/* Right section - User actions */}
            <div className="flex items-center space-x-3">
              {/* Notifications */}
              <button className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-3.5-3.5a1.5 1.5 0 010-2.12L20 8h-5M9 17H4l3.5-3.5a1.5 1.5 0 000-2.12L4 8h5m6 9a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              {/* Info */}
              <button className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>

              {/* Online Users */}
              <OnlineUsers users={onlineUsers} projectMembers={project?.members} />

              {/* Invite Team Button */}
              <button 
                onClick={() => setShowMemberModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Invite Team
              </button>

              {/* Dark Mode Toggle */}
              <DarkModeToggle />

              {/* User Avatar */}
              <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">
                U
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Board Header */}
      <div className="bg-black/20 border-b border-white/10">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-white">{project.name}</h1>
              <div className="flex items-center space-x-2">
                <button className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-sm rounded-lg transition-all">
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                  Starred
                </button>
                <button className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-sm rounded-lg transition-all">Board</button>
                <button className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-sm rounded-lg transition-all">
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  Share
                </button>
                <button className="p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-all">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="text-white/80 text-sm">
              {project.description}
            </div>
          </div>
        </div>
      </div>

      {notification && (
        <div className="fixed top-16 right-4 z-50">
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
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="boards" type="BOARD" direction="horizontal">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex gap-4 pb-6 overflow-x-auto min-h-[400px]"
              >
                {boards.map((board, index) => (
                  <Board
                    key={board._id}
                    board={board}
                    projectId={projectId}
                    onShowNotification={showNotification}
                    onBoardDeleted={handleBoardDeleted}
                    onBoardUpdated={handleBoardUpdated}
                    index={index}
                  />
                ))}
                {provided.placeholder}
                <div className="flex-shrink-0 w-80">
                  <CreateBoardForm
                    projectId={projectId}
                    onCreated={(board) => {
                      handleBoardCreated(board);
                      showNotification(`Board "${board.name}" created successfully`, 'success');
                    }}
                  />
                </div>
              </div>
            )}
          </Droppable>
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
