import User from '../models/User.js';
import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import Project from '../models/Project.js';
import Task from '../models/Task.js';

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Change user password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        res.status(400);
        throw new Error('Please provide old and new passwords');
    }

    const user = await User.findById(req.user._id);

    if (user && (await user.comparePassword(oldPassword))) {
        user.password = newPassword;
        await user.save();
        res.json({ message: 'Password changed successfully' });
    } else {
        res.status(401);
        throw new Error('Invalid old password');
    }
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({});
  res.json(users);
});

// @desc    Update user role
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    user.role = req.body.role || user.role;
    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    // Check if user is trying to delete themselves
    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot delete yourself');
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed successfully' });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Get user activity analytics
// @route   GET /api/users/admin/analytics
// @access  Private/Admin
const getUserAnalytics = asyncHandler(async (req, res) => {
  try {
    // Get user statistics by role
    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    // Get recent user registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Get users with their project and task activity
    const usersWithActivity = await User.find({}).lean();
    
    const userActivityPromises = usersWithActivity.map(async (user) => {
      // Count projects where user is a member
      const projectCount = await Project.countDocuments({
        'members.user': user._id
      });

      // Count projects where user is admin
      const adminProjectCount = await Project.countDocuments({
        'members.user': user._id,
        'members.role': 'admin'
      });

      return {
        ...user,
        activity: {
          projectCount,
          adminProjectCount,
          lastLogin: user.updatedAt // Using updatedAt as proxy for last activity
        }
      };
    });

    const userActivity = await Promise.all(userActivityPromises);

    // Sort users by activity level
    userActivity.sort((a, b) => {
      return (b.activity.projectCount + b.activity.adminProjectCount) - 
             (a.activity.projectCount + a.activity.adminProjectCount);
    });

    const analytics = {
      overview: {
        totalUsers: usersWithActivity.length,
        recentUsers,
        usersByRole: usersByRole.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      },
      topUsers: userActivity.slice(0, 10), // Top 10 most active users
      allUsers: userActivity
    };

    res.json(analytics);
  } catch (err) {
    console.error('Error in getUserAnalytics:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getUsers,
  updateUserRole,
  deleteUser,
  getUserAnalytics,
};
