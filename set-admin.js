// Quick script to set a user as admin (for testing purposes)
// This would typically be done during initial setup or via database directly

import mongoose from 'mongoose';
import User from './backend/src/models/User.js';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/.env' });

async function setUserAsAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/project_management');
    console.log('Connected to MongoDB');

    // Find user by email and update role
    const adminEmail = 'admin@example.com';
    const user = await User.findOneAndUpdate(
      { email: adminEmail },
      { role: 'Admin' },
      { new: true }
    );

    if (user) {
      console.log(`✅ User ${user.email} role updated to: ${user.role}`);
    } else {
      console.log(`❌ User with email ${adminEmail} not found`);
    }

    // List all users and their roles
    const users = await User.find({}, 'name email role');
    console.log('\n📋 All users:');
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
    });

    await mongoose.disconnect();
    console.log('\n✅ Database connection closed');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

setUserAsAdmin();
