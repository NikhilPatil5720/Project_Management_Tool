// Test script for User Profile Management and User Roles & Permissions
// Run this with: node test-user-features.js

const BASE_URL = 'http://localhost:4000/api';

// Test data
const testUser = {
  name: 'Test User',
  email: 'testuser@example.com',
  password: 'password123'
};

const adminUser = {
  name: 'Admin User', 
  email: 'admin@example.com',
  password: 'admin123'
};

let userToken = '';
let adminToken = '';
let testUserId = '';

// Helper function to make HTTP requests
async function makeRequest(url, method = 'GET', data = null, token = '') {
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, config);
    const result = await response.json();
    
    console.log(`${method} ${url}`);
    console.log(`Status: ${response.status}`);
    console.log('Response:', result);
    console.log('---');
    
    return { status: response.status, data: result };
  } catch (error) {
    console.error('Request failed:', error.message);
    return { status: 500, error: error.message };
  }
}

// Test functions
async function testUserRegistration() {
  console.log('🔐 TESTING USER REGISTRATION');
  
  // Register regular user
  await makeRequest(`${BASE_URL}/auth/register`, 'POST', testUser);
  
  // Register admin user  
  await makeRequest(`${BASE_URL}/auth/register`, 'POST', adminUser);
}

async function testUserLogin() {
  console.log('🔐 TESTING USER LOGIN');
  
  // Login regular user
  const userLogin = await makeRequest(`${BASE_URL}/auth/login`, 'POST', {
    email: testUser.email,
    password: testUser.password
  });
  
  if (userLogin.data.token) {
    userToken = userLogin.data.token;
    console.log('✅ User login successful');
  }
  
  // Login admin user
  const adminLogin = await makeRequest(`${BASE_URL}/auth/login`, 'POST', {
    email: adminUser.email,
    password: adminUser.password
  });
  
  if (adminLogin.data.token) {
    adminToken = adminLogin.data.token;
    console.log('✅ Admin login successful');
  }
}

async function testUserProfileManagement() {
  console.log('👤 TESTING USER PROFILE MANAGEMENT');
  
  if (!userToken) {
    console.log('❌ No user token available');
    return;
  }
  
  // Test 1: Get user profile
  console.log('Test 1: Get User Profile');
  await makeRequest(`${BASE_URL}/users/profile`, 'GET', null, userToken);
  
  // Test 2: Update user profile
  console.log('Test 2: Update User Profile');
  const updatedProfile = {
    name: 'Updated Test User',
    email: 'updated.testuser@example.com'
  };
  await makeRequest(`${BASE_URL}/users/profile`, 'PUT', updatedProfile, userToken);
  
  // Test 3: Change password
  console.log('Test 3: Change Password');
  const passwordChange = {
    oldPassword: 'password123',
    newPassword: 'newpassword123'
  };
  await makeRequest(`${BASE_URL}/users/change-password`, 'PUT', passwordChange, userToken);
  
  // Test 4: Try to access profile without token (should fail)
  console.log('Test 4: Access Profile Without Token (Should Fail)');
  await makeRequest(`${BASE_URL}/users/profile`, 'GET');
}

async function testUserRolesAndPermissions() {
  console.log('🔒 TESTING USER ROLES AND PERMISSIONS');
  
  if (!adminToken) {
    console.log('❌ No admin token available');
    return;
  }
  
  // Test 1: Admin gets all users
  console.log('Test 1: Admin Gets All Users');
  const usersResponse = await makeRequest(`${BASE_URL}/users`, 'GET', null, adminToken);
  
  if (usersResponse.data && usersResponse.data.length > 0) {
    // Find a user to test role update (not the admin)
    testUserId = usersResponse.data.find(user => user.email !== adminUser.email)?._id;
  }
  
  // Test 2: Regular user tries to access admin route (should fail)
  console.log('Test 2: Regular User Tries Admin Route (Should Fail)');
  await makeRequest(`${BASE_URL}/users`, 'GET', null, userToken);
  
  // Test 3: Admin updates user role
  if (testUserId) {
    console.log('Test 3: Admin Updates User Role');
    await makeRequest(`${BASE_URL}/users/${testUserId}`, 'PUT', { role: 'Project Manager' }, adminToken);
  }
  
  // Test 4: Regular user tries to update another user's role (should fail)
  if (testUserId) {
    console.log('Test 4: Regular User Tries to Update Role (Should Fail)');
    await makeRequest(`${BASE_URL}/users/${testUserId}`, 'PUT', { role: 'Admin' }, userToken);
  }
  
  // Test 5: Admin deletes user
  if (testUserId) {
    console.log('Test 5: Admin Deletes User');
    await makeRequest(`${BASE_URL}/users/${testUserId}`, 'DELETE', null, adminToken);
  }
}

async function runAllTests() {
  console.log('🚀 STARTING USER FEATURES TESTING');
  console.log('='.repeat(50));
  
  try {
    await testUserRegistration();
    await testUserLogin();
    await testUserProfileManagement();
    await testUserRolesAndPermissions();
    
    console.log('✅ ALL TESTS COMPLETED');
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Check if fetch is available (Node.js 18+)
if (typeof fetch === 'undefined') {
  console.log('❌ This script requires Node.js 18+ or install node-fetch');
  console.log('Alternative: Use the provided curl commands or Postman collection');
} else {
  runAllTests();
}
