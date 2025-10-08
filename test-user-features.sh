#!/bin/bash

echo "🚀 Testing User Features - Project Management Tool"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:4000/api"

echo -e "\n${YELLOW}1. Testing User Registration${NC}"
echo "----------------------------"

# Test 1: Register a test user
echo "Registering test user..."
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Test User", "email": "testuser@example.com", "password": "password123"}')

echo "Registration Response: $REGISTER_RESPONSE"

# Test 2: Register an admin user
echo "Registering admin user..."
ADMIN_REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Admin User", "email": "admin@example.com", "password": "admin123"}')

echo "Admin Registration Response: $ADMIN_REGISTER_RESPONSE"

echo -e "\n${YELLOW}2. Testing User Login${NC}"
echo "----------------------"

# Test 3: Login test user
echo "Logging in test user..."
LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "testuser@example.com", "password": "password123"}')

echo "Login Response: $LOGIN_RESPONSE"

# Extract token (assuming JSON response with token field)
USER_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "User Token: $USER_TOKEN"

# Test 4: Login admin user
echo "Logging in admin user..."
ADMIN_LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "admin123"}')

echo "Admin Login Response: $ADMIN_LOGIN_RESPONSE"

ADMIN_TOKEN=$(echo $ADMIN_LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "Admin Token: $ADMIN_TOKEN"

echo -e "\n${YELLOW}3. Testing User Profile Management${NC}"
echo "-----------------------------------"

if [ ! -z "$USER_TOKEN" ]; then
    # Test 5: Get user profile
    echo "Getting user profile..."
    PROFILE_RESPONSE=$(curl -s -X GET $BASE_URL/users/profile \
      -H "Authorization: Bearer $USER_TOKEN")
    echo "Profile Response: $PROFILE_RESPONSE"

    # Test 6: Update user profile
    echo "Updating user profile..."
    UPDATE_RESPONSE=$(curl -s -X PUT $BASE_URL/users/profile \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $USER_TOKEN" \
      -d '{"name": "Updated Test User", "email": "updated.testuser@example.com"}')
    echo "Update Response: $UPDATE_RESPONSE"

    # Test 7: Change password
    echo "Changing password..."
    PASSWORD_RESPONSE=$(curl -s -X PUT $BASE_URL/users/change-password \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $USER_TOKEN" \
      -d '{"oldPassword": "password123", "newPassword": "newpassword123"}')
    echo "Password Change Response: $PASSWORD_RESPONSE"
else
    echo -e "${RED}❌ No user token available, skipping profile tests${NC}"
fi

echo -e "\n${YELLOW}4. Testing Authorization (Should Fail)${NC}"
echo "--------------------------------------"

# Test 8: Try to access profile without token
echo "Accessing profile without token (should fail)..."
NO_TOKEN_RESPONSE=$(curl -s -X GET $BASE_URL/users/profile)
echo "No Token Response: $NO_TOKEN_RESPONSE"

echo -e "\n${YELLOW}5. Testing Admin Routes${NC}"
echo "-----------------------"

if [ ! -z "$ADMIN_TOKEN" ]; then
    # Test 9: Admin gets all users
    echo "Admin getting all users..."
    USERS_RESPONSE=$(curl -s -X GET $BASE_URL/users \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    echo "All Users Response: $USERS_RESPONSE"

    # Test 10: Regular user tries admin route (should fail)
    echo "Regular user trying admin route (should fail)..."
    if [ ! -z "$USER_TOKEN" ]; then
        FORBIDDEN_RESPONSE=$(curl -s -X GET $BASE_URL/users \
          -H "Authorization: Bearer $USER_TOKEN")
        echo "Forbidden Response: $FORBIDDEN_RESPONSE"
    fi
else
    echo -e "${RED}❌ No admin token available, skipping admin tests${NC}"
fi

echo -e "\n${GREEN}✅ Testing completed!${NC}"
echo "Check the responses above to verify functionality."
echo ""
echo "📝 Next steps:"
echo "1. Open http://localhost:5173 in your browser"
echo "2. Test the frontend user profile and admin components"
echo "3. Verify role-based UI restrictions"
