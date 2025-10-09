
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import boardRoutes from './routes/boards.js';
import taskRoutes from './routes/tasks.js';
import commentRoutes from './routes/comments.js';
import userRoutes from './routes/users.js';
import teamRoutes from './routes/teams.js';
import dashboardRoutes from './routes/dashboard.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects', boardRoutes); // boards endpoints use /api/:projectId/boards
app.use('/api/boards', boardRoutes); // individual board operations use /api/boards/:boardId
app.use('/api/tasks', taskRoutes);
app.use('/api', commentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teams', teamRoutes);

// Connect DB
connectDB(process.env.MONGO_URI);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
