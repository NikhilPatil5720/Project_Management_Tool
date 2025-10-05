// src/controllers/projectController.js
import Project from '../models/Project.js';
import Board from '../models/Board.js';
import User from '../models/User.js';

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
