// src/controllers/teamController.js
import Team from '../models/Team.js';
import User from '../models/User.js';
import asyncHandler from 'express-async-handler';

// @desc    Create a new team
// @route   POST /api/teams
// @access  Private (Admin only)
export const createTeam = asyncHandler(async (req, res) => {
  const { name, description, leaderId, memberIds = [] } = req.body;

  if (!name || !leaderId) {
    return res.status(400).json({ message: 'Team name and leader are required' });
  }

  // Verify leader exists
  const leader = await User.findById(leaderId);
  if (!leader) {
    return res.status(404).json({ message: 'Leader not found' });
  }

  // Verify all members exist
  if (memberIds.length > 0) {
    const members = await User.find({ _id: { $in: memberIds } });
    if (members.length !== memberIds.length) {
      return res.status(404).json({ message: 'One or more members not found' });
    }
  }

  const team = await Team.create({
    name,
    description,
    leader: leaderId,
    members: memberIds,
    createdBy: req.user._id
  });

  const populatedTeam = await Team.findById(team._id)
    .populate('leader', 'name email')
    .populate('members', 'name email')
    .populate('createdBy', 'name email');

  res.status(201).json(populatedTeam);
});

// @desc    Get all teams
// @route   GET /api/teams
// @access  Private (Admin only)
export const getTeams = asyncHandler(async (req, res) => {
  const teams = await Team.find({ isActive: true })
    .populate('leader', 'name email role')
    .populate('members', 'name email role')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  res.json(teams);
});

// @desc    Get single team
// @route   GET /api/teams/:id
// @access  Private
export const getTeam = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id)
    .populate('leader', 'name email role')
    .populate('members', 'name email role')
    .populate('createdBy', 'name email');

  if (!team) {
    return res.status(404).json({ message: 'Team not found' });
  }

  res.json(team);
});

// @desc    Update team
// @route   PUT /api/teams/:id
// @access  Private (Admin only)
export const updateTeam = asyncHandler(async (req, res) => {
  const { name, description, leaderId, memberIds } = req.body;

  const team = await Team.findById(req.params.id);
  if (!team) {
    return res.status(404).json({ message: 'Team not found' });
  }

  // Update fields if provided
  if (name) team.name = name;
  if (description !== undefined) team.description = description;
  
  if (leaderId) {
    const leader = await User.findById(leaderId);
    if (!leader) {
      return res.status(404).json({ message: 'Leader not found' });
    }
    team.leader = leaderId;
  }

  if (memberIds) {
    const members = await User.find({ _id: { $in: memberIds } });
    if (members.length !== memberIds.length) {
      return res.status(404).json({ message: 'One or more members not found' });
    }
    team.members = memberIds;
  }

  const updatedTeam = await team.save();
  
  const populatedTeam = await Team.findById(updatedTeam._id)
    .populate('leader', 'name email role')
    .populate('members', 'name email role')
    .populate('createdBy', 'name email');

  res.json(populatedTeam);
});

// @desc    Delete team (soft delete)
// @route   DELETE /api/teams/:id
// @access  Private (Admin only)
export const deleteTeam = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  
  if (!team) {
    return res.status(404).json({ message: 'Team not found' });
  }

  team.isActive = false;
  await team.save();

  res.json({ message: 'Team deleted successfully' });
});

// @desc    Add member to team
// @route   POST /api/teams/:id/members
// @access  Private (Admin or Team Leader)
export const addTeamMember = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  
  const team = await Team.findById(req.params.id);
  if (!team) {
    return res.status(404).json({ message: 'Team not found' });
  }

  // Check if user is admin or team leader
  if (req.user.role !== 'Admin' && !team.leader.equals(req.user._id)) {
    return res.status(403).json({ message: 'Not authorized to add members to this team' });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (team.members.includes(userId)) {
    return res.status(400).json({ message: 'User is already a team member' });
  }

  team.members.push(userId);
  await team.save();

  const updatedTeam = await Team.findById(team._id)
    .populate('leader', 'name email role')
    .populate('members', 'name email role');

  res.json(updatedTeam);
});

// @desc    Remove member from team
// @route   DELETE /api/teams/:id/members/:userId
// @access  Private (Admin or Team Leader)
export const removeTeamMember = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  
  const team = await Team.findById(req.params.id);
  if (!team) {
    return res.status(404).json({ message: 'Team not found' });
  }

  // Check if user is admin or team leader
  if (req.user.role !== 'Admin' && !team.leader.equals(req.user._id)) {
    return res.status(403).json({ message: 'Not authorized to remove members from this team' });
  }

  // Cannot remove team leader
  if (team.leader.equals(userId)) {
    return res.status(400).json({ message: 'Cannot remove team leader. Change leader first.' });
  }

  team.members = team.members.filter(member => !member.equals(userId));
  await team.save();

  const updatedTeam = await Team.findById(team._id)
    .populate('leader', 'name email role')
    .populate('members', 'name email role');

  res.json(updatedTeam);
});

// @desc    Get teams for current user
// @route   GET /api/teams/my-teams
// @access  Private
export const getMyTeams = asyncHandler(async (req, res) => {
  const teams = await Team.find({
    isActive: true,
    $or: [
      { leader: req.user._id },
      { members: req.user._id }
    ]
  })
    .populate('leader', 'name email role')
    .populate('members', 'name email role')
    .sort({ createdAt: -1 });

  res.json(teams);
});