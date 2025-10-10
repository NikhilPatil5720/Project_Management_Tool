// Utility script to clean up projects with null user references
// Run this script to fix existing data
import mongoose from 'mongoose';
import Project from './src/models/Project.js';

const cleanupProjects = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/Peoject_Management');
    console.log('Connected to MongoDB');

    // Find all projects
    const projects = await Project.find({});
    console.log(`Found ${projects.length} projects`);

    let cleanedCount = 0;

    for (const project of projects) {
      const originalMemberCount = project.members.length;
      
      // Filter out members with null user references
      project.members = project.members.filter(member => member.user);
      
      if (project.members.length < originalMemberCount) {
        await project.save();
        cleanedCount++;
        console.log(`Cleaned project "${project.name}": removed ${originalMemberCount - project.members.length} null user references`);
      }
    }

    console.log(`Cleanup complete. Cleaned ${cleanedCount} projects.`);
    process.exit(0);
  } catch (error) {
    console.error('Error during cleanup:', error);
    process.exit(1);
  }
};

cleanupProjects();
