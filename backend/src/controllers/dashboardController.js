import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import Board from '../models/Board.js';

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get projects where user is a member
    const projects = await Project.find({
      'members.user': userId
    }).populate('members.user', 'name email');

    // Get all boards for these projects
    const projectIds = projects.map(p => p._id);
    const boards = await Board.find({
      project: { $in: projectIds }
    });

    // Get all tasks for these boards
    const boardIds = boards.map(b => b._id);
    const tasks = await Task.find({
      board: { $in: boardIds }
    });

    // Calculate statistics
    const totalProjects = projects.length;
    const totalBoards = boards.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.status === 'done').length;
    const activeTasks = totalTasks - completedTasks;
    
    // Count unique members across all projects
    const uniqueMembers = new Set();
    projects.forEach(project => {
      if (project.members) {
        project.members.forEach(member => {
          if (member.user && member.user._id) {
            uniqueMembers.add(member.user._id.toString());
          }
        });
      }
    });

    // Get recent tasks (last 7 days)
    const recentTasks = await Task.find({
      board: { $in: boardIds },
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    }).populate('board', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // Create enhanced project data with board and task counts
    const enhancedProjects = await Promise.all(projects.map(async (project) => {
      const projectBoards = boards.filter(board => board.project.toString() === project._id.toString());
      const projectBoardIds = projectBoards.map(b => b._id);
      const projectTasks = tasks.filter(task => 
        projectBoardIds.some(boardId => boardId.toString() === task.board.toString())
      );
      const projectCompletedTasks = projectTasks.filter(task => task.status === 'done');

      // Get tasks for each board
      const boardsWithTasks = await Promise.all(projectBoards.map(async (board) => {
        const boardTasks = tasks.filter(task => task.board.toString() === board._id.toString());
        return {
          _id: board._id,
          name: board.name,
          position: board.position,
          taskCount: boardTasks.length,
          tasks: boardTasks.slice(0, 3).map(task => ({
            _id: task._id,
            title: task.title,
            status: task.status
          }))
        };
      }));

      return {
        _id: project._id,
        name: project.name,
        description: project.description,
        boardCount: projectBoards.length,
        taskCount: projectTasks.length,
        memberCount: project.members ? project.members.length : 0,
        completedTaskCount: projectCompletedTasks.length,
        boards: boardsWithTasks
      };
    }));

    res.json({
      success: true,
      data: {
        totalProjects,
        totalBoards,
        totalTasks,
        completedTasks,
        activeTasks,
        totalMembers: uniqueMembers.size,
        recentTasks,
        projects: enhancedProjects
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard statistics',
      error: error.message
    });
  }
};
