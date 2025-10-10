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
    const isMember = project.members.some(m => m.user && m.user._id.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Filter out members with null users and map to response format
    const members = project.members
      .filter(m => m.user) // Filter out null user references
      .map(m => ({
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
        // Count tasks with status 'done' instead of just checking board position
        const completedTasks = await Task.countDocuments({ 
          board: { $in: boardIds }, 
          status: 'done' 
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
      // Count tasks with status 'done' instead of just checking board position
      const projectCompletedTasks = await Task.countDocuments({ 
        board: { $in: boardIds }, 
        status: 'done' 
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

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private (Admin only)
export const addProjectMember = async (req, res) => {
  console.log('addProjectMember called with:', { projectId: req.params.id, body: req.body });
  try {
    const { email, role = 'member' } = req.body;
    const projectId = req.params.id;

    // Find project and check if user is admin
    const project = await Project.findById(projectId).populate('members.user', 'name email');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if current user is project admin
    const isAdmin = project.members.some(m => 
      m.user && m.user._id.toString() === req.user._id.toString() && m.role === 'admin'
    );
    if (!isAdmin) {
      return res.status(403).json({ message: 'Only project admins can add members' });
    }

    // Find user by email
    const userToAdd = await User.findOne({ email: email.toLowerCase() });
    if (!userToAdd) {
      return res.status(404).json({ message: 'User not found with this email' });
    }

    // Check if user is already a member
    const isAlreadyMember = project.members.some(m => 
      m.user && m.user._id.toString() === userToAdd._id.toString()
    );
    if (isAlreadyMember) {
      return res.status(400).json({ message: 'User is already a project member' });
    }

    // Add member to project
    project.members.push({ user: userToAdd._id, role });
    await project.save();

    // Return updated member list
    const updatedProject = await Project.findById(projectId).populate('members.user', 'name email');
    const members = updatedProject.members
      .filter(m => m.user) // Filter out null user references
      .map(m => ({
        _id: m.user._id,
        name: m.user.name,
        email: m.user.email,
        role: m.role
    }));

    res.json({ message: 'Member added successfully', members });
  } catch (err) {
    console.error('Error in addProjectMember:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private (Admin only)
export const removeProjectMember = async (req, res) => {
  try {
    const { id: projectId, userId } = req.params;

    // Find project
    const project = await Project.findById(projectId).populate('members.user', 'name email');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if current user is project admin
    const isAdmin = project.members.some(m => 
      m.user && m.user._id.toString() === req.user._id.toString() && m.role === 'admin'
    );
    if (!isAdmin) {
      return res.status(403).json({ message: 'Only project admins can remove members' });
    }

    // Check if trying to remove themselves
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot remove yourself from the project' });
    }

    // Check if member exists
    const memberIndex = project.members.findIndex(m => m.user && m.user._id.toString() === userId);
    if (memberIndex === -1) {
      return res.status(404).json({ message: 'Member not found in this project' });
    }

    // Remove member
    project.members.splice(memberIndex, 1);
    await project.save();

    // Return updated member list
    const updatedProject = await Project.findById(projectId).populate('members.user', 'name email');
    const members = updatedProject.members
      .filter(m => m.user) // Filter out null user references
      .map(m => ({
        _id: m.user._id,
        name: m.user.name,
        email: m.user.email,
        role: m.role
      }));

    res.json({ message: 'Member removed successfully', members });
  } catch (err) {
    console.error('Error in removeProjectMember:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Search users by email for invitation
// @route   GET /api/projects/search-users?email=query
// @access  Private
export const searchUsers = async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email || email.length < 2) {
      return res.json([]);
    }

    // Search users by email (case-insensitive, partial match)
    const users = await User.find({
      email: { $regex: email, $options: 'i' }
    }).select('name email').limit(10);

    res.json(users);
  } catch (err) {
    console.error('Error in searchUsers:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a project (Admin only)
// @route   DELETE /api/projects/admin/:id
// @access  Private/Admin
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Delete all boards associated with this project
    const boards = await Board.find({ project: req.params.id });
    const boardIds = boards.map(board => board._id);

    // Delete all tasks in those boards
    if (boardIds.length > 0) {
      await Task.deleteMany({ board: { $in: boardIds } });
    }

    // Delete all boards
    await Board.deleteMany({ project: req.params.id });

    // Delete the project
    await Project.findByIdAndDelete(req.params.id);

    res.json({ message: 'Project and all associated data deleted successfully' });
  } catch (err) {
    console.error('Error in deleteProject:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
