# User Features Testing Guide

This guide shows you how to test the implemented user features in your Project Management Tool.

## Prerequisites
- Backend server running on http://localhost:4000
- Frontend server running on http://localhost:5173
- A tool like Postman, curl, or browser developer tools

## Feature 1: User Profile Management

### 1.1 Register a Test User
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "testuser@example.com", 
    "password": "password123"
  }'
```

### 1.2 Login to Get Token
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "password123"
  }'
```
**Save the token from response for next requests**

### 1.3 Get User Profile
```bash
curl -X GET http://localhost:4000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 1.4 Update User Profile
```bash
curl -X PUT http://localhost:4000/api/users/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Updated Test User",
    "email": "updated.testuser@example.com"
  }'
```

### 1.5 Change Password
```bash
curl -X PUT http://localhost:4000/api/users/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "oldPassword": "password123",
    "newPassword": "newpassword123"
  }'
```

## Feature 2: User Roles and Permissions

### 2.1 Create Admin User
First, you need to manually set a user as Admin in the database or modify the User model to allow admin registration.

Option 1 - Via Database (MongoDB):
```javascript
// Connect to your MongoDB and run:
db.users.updateOne(
  { email: "testuser@example.com" },
  { $set: { role: "Admin" } }
)
```

Option 2 - Register and then update via code:
```bash
# Register admin user
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

### 2.2 Login as Admin
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

### 2.3 Test Admin Routes

#### Get All Users (Admin Only)
```bash
curl -X GET http://localhost:4000/api/users \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE"
```

#### Update User Role (Admin Only)
```bash
curl -X PUT http://localhost:4000/api/users/USER_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE" \
  -d '{
    "role": "Project Manager"
  }'
```

#### Delete User (Admin Only)
```bash
curl -X DELETE http://localhost:4000/api/users/USER_ID_HERE \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE"
```

### 2.4 Test Permission Restrictions

#### Regular User Tries Admin Route (Should Fail)
```bash
curl -X GET http://localhost:4000/api/users \
  -H "Authorization: Bearer REGULAR_USER_TOKEN"
```
**Expected: 403 Forbidden**

#### Access Protected Route Without Token (Should Fail)
```bash
curl -X GET http://localhost:4000/api/users/profile
```
**Expected: 401 Unauthorized**

## Frontend Testing

### 1. User Profile Component
1. Navigate to http://localhost:5173
2. Login with your test user
3. Access the User Profile component
4. Test profile updates and password changes
5. Verify role-based UI restrictions

### 2. Admin User Management
1. Login as an admin user
2. Navigate to the Admin/UserManagement component
3. Test user role updates
4. Test user deletion
5. Verify non-admin users cannot access this page

## Expected Test Results

### ✅ Working Features:
- User registration and login
- Get/update user profile
- Password change
- Role-based route protection
- Admin user management
- Frontend role-based UI rendering

### ❌ Should Fail (Expected Behavior):
- Accessing protected routes without token
- Regular users accessing admin routes
- Invalid login credentials
- Updating other users' profiles without admin role

## Troubleshooting

1. **Server not responding**: Ensure backend is running on port 4000
2. **CORS errors**: Check if frontend and backend are on correct ports
3. **Token expired**: Re-login to get a fresh token
4. **Permission denied**: Ensure user has correct role for the operation
5. **Database connection**: Check MongoDB connection in backend logs
