import { io } from "socket.io-client";
import { getToken } from "../utils/auth";

const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
let socket;

export function initSocket() {
  if (socket) return socket;
  
  const token = getToken();
  console.log('Initializing socket with token:', token); // Debug log
  
  socket = io(BASE, {
    auth: { token: token ? `Bearer ${token}` : null },
    path: '/socket.io',
    transports: ['websocket', 'polling']
  });

  // Debug logs for connection status
  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error.message);
  });

  // Setup socket event listeners
  socket.on('connect', () => {
    console.log('Connected to socket server');
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  socket.on('task-updated', (data) => {
    // Dispatch task update event
    window.dispatchEvent(new CustomEvent('task-updated', { detail: data }));
  });

  socket.on('comment-added', (data) => {
    // Dispatch new comment event
    window.dispatchEvent(new CustomEvent('comment-added', { detail: data }));
  });

  socket.on('assignment-updated', (data) => {
    // Dispatch assignment update event
    window.dispatchEvent(new CustomEvent('assignment-updated', { detail: data }));
  });

  return socket;
}

export function getSocket() {
  return socket;
}

// Helper functions for emitting socket events
export function joinProject(projectId) {
  if (!socket) return;
  socket.emit('join-project', projectId);
}

export function leaveProject(projectId) {
  if (!socket) return;
  socket.emit('leave-project', projectId);
}

export function emitTaskUpdate(projectId, taskId, changes) {
  if (!socket) return;
  socket.emit('task-update', { projectId, taskId, changes });
}

export function emitNewComment(projectId, taskId, comment) {
  if (!socket) return;
  socket.emit('new-comment', { projectId, taskId, comment });
}

export function emitTaskAssignment(projectId, taskId, assignee) {
  if (!socket) return;
  socket.emit('task-assigned', { projectId, taskId, assignee });
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
