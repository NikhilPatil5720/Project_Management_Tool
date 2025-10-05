import { Server } from 'socket.io';

function setupSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST']
    }
  });

  // Authentication middleware
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token?.split(' ')[1];
      if (!token) {
        return next(new Error('Authentication required'));
      }
      socket.userId = token; // We'll validate the token in a proper way later
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-project', (projectId) => {
      console.log(`User ${socket.userId} joined project ${projectId}`);
      socket.join(`project:${projectId}`);
      io.to(`project:${projectId}`).emit('user-joined', {
        userId: socket.userId,
        projectId
      });
    });

    socket.on('leave-project', (projectId) => {
      console.log(`User ${socket.userId} left project ${projectId}`);
      socket.leave(`project:${projectId}`);
      io.to(`project:${projectId}`).emit('user-left', {
        userId: socket.userId,
        projectId
      });
    });

    socket.on('task-updated', (data) => {
      io.to(`project:${data.projectId}`).emit('task-updated', data);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  return io;
}

export default setupSocket;