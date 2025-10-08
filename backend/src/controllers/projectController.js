// src/controllers/projectController.js
import Project from '../models/Project.js';
import Board from '../models/Board.js';
import User from '../models/User.js';
import Task from '../models/Task.js';

export const createProject = async (req, res) => {
  try {
    const project = new Project({
      name: req.body.name,
      description: req.body.description || '',
      members: [{ user: req.user._id, role: 'admin' }]
    });
    await project.save();

    // create default boards
    const todo = new Board({ project: project._id, name: 'To Do', position: 0 });
    const doing = new Board({ project: project._id, name: 'Doing', position: 1 });
    const done = new Board({ project: project._id, name: 'Done', position: 2 });
    await Promise.all([todo.save(), doing.save(), done.save()]);

    res.json({ project, boards: [todo, doing, done] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserProjects = async (req, res) => {
  const projects = await Project.find({ 'members.user': req.user._id });
  res.json(projects);
};

export const getProject = async (req, res) => {
  const project = await Project.findById(req.params.id).populate('members.user', 'name email');
  if (!project) return res.status(404).json({ message: 'Not found' });
  res.json(project);
};

export const getProjectMembers = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('members.user', 'name email');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only project members can see other members
    const isMember = project.members.some(m => m.user._id.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const members = project.members.map(m => ({
      _id: m.user._id,
      name: m.user.name,
      email: m.user.email,
      role: m.role
    }));

    res.json(members);
  } catch (err) {
    console.error('Error in getProjectMembers:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all projects (Admin only)
// @route   GET /api/projects/admin/all
// @access  Private/Admin
export const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find({})
      .populate('members.user', 'name email role')
      .sort({ createdAt: -1 });

    // Add project statistics
    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        const boards = await Board.find({ project: project._id });
        const boardIds = boards.map(board => board._id);
        
        const totalTasks = await Task.countDocuments({ board: { $in: boardIds } });
        const completedTasks = await Task.countDocuments({ 
          board: { $in: boardIds }, 
          status: 'Done' 
        });

        return {
          ...project.toObject(),
          stats: {
            totalTasks,
            completedTasks,
            completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
            totalBoards: boards.length,
            totalMembers: project.members.length
          }
        };
      })
    );

    res.json(projectsWithStats);
  } catch (err) {
    console.error('Error in getAllProjects:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get project analytics overview
// @route   GET /api/projects/admin/analytics
// @access  Private/Admin
export const getProjectAnalytics = async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments({});
    const totalUsers = await User.countDocuments({});
    
    // Get projects created in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentProjects = await Project.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Get all projects with task counts
    const projects = await Project.find({});
    let totalTasks = 0;
    let completedTasks = 0;

    for (const project of projects) {
      const boards = await Board.find({ project: project._id });
      const boardIds = boards.map(board => board._id);
      
      const projectTotalTasks = await Task.countDocuments({ board: { $in: boardIds } });
      const projectCompletedTasks = await Task.countDocuments({ 
        board: { $in: boardIds }, 
        status: 'Done' 
      });

      totalTasks += projectTotalTasks;
      completedTasks += projectCompletedTasks;
    }

    // Get user activity (users who created projects recently)
    const activeUsers = await Project.distinct('members.user', {
      createdAt: { $gte: thirtyDaysAgo }
    });

    const analytics = {
      overview: {
        totalProjects,
        totalUsers,
        totalTasks,
        completedTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      },
      recent: {
        recentProjects,
        activeUsers: activeUsers.length
      }
    };

    res.json(analytics);
  } catch (err) {
    console.error('Error in getProjectAnalytics:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
