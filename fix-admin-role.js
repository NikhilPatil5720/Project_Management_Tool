// Simple script to fix admin role using MongoDB shell commands
// Since the Node.js script had dependency issues, let's use the API itself

const BASE_URL = 'http://localhost:4000/api';

async function fixAdminRole() {
  try {
    // First, we need to manually update via direct API call
    // Since we can't access admin routes without being admin, we need a workaround
    
    console.log('We need to fix the admin role in the database...');
    console.log('The admin user (admin@example.com) currently has role "Member"');
    console.log('');
    console.log('Quick fix options:');
    console.log('1. Use MongoDB Compass or shell to update directly');
    console.log('2. Temporarily modify the User model default role');
    console.log('3. Create a one-time admin setup route');
    console.log('');
    console.log('MongoDB Command:');
    console.log('db.users.updateOne(');
    console.log('  { email: "admin@example.com" },');
    console.log('  { $set: { role: "Admin" } }');
    console.log(')');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

fixAdminRole();
