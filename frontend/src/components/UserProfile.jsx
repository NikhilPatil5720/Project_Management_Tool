import React, { useState, useEffect } from 'react';
import { getUserProfile, updateUserProfile, changePassword } from '../lib/api';
import { getUserRole } from '../utils/auth'; // Import getUserRole

const UserProfile = () => {
  const [user, setUser] = useState({ name: '', email: '' });
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const userRole = getUserRole(); // Get the user's role

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const profile = await getUserProfile();
        setUser({ name: profile.name, email: profile.email });
      } catch (error) {
        setMessage('Failed to fetch user profile');
      }
    };
    fetchUserProfile();
  }, []);

  const handleProfileChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateUserProfile(user);
      setMessage('Profile updated successfully');
    } catch (error) {
      setMessage('Failed to update profile');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    try {
      await changePassword(passwords);
      setMessage('Password changed successfully');
      setPasswords({ oldPassword: '', newPassword: '' });
    } catch (error) {
      setMessage('Failed to change password');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">User Profile</h1>
      {message && <p className="mb-4">{message}</p>}

      {/* Conditionally render profile update form */}
      {userRole === 'Admin' || userRole === 'Project Manager' ? (
        <form onSubmit={handleProfileSubmit} className="mb-8">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={user.name}
              onChange={handleProfileChange}
              className="w-full p-2 border rounded"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={user.email}
              onChange={handleProfileChange}
              className="w-full p-2 border rounded"
            />
          </div>
          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
            Update Profile
          </button>
        </form>
      ) : (
        <div className="mb-8">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Name</label>
            <p>{user.name}</p>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Email</label>
            <p>{user.email}</p>
          </div>
        </div>
      )}

      {/* Conditionally render password change form */}
      {userRole === 'Admin' || userRole === 'Project Manager' ? (
        <>
          <h2 className="text-xl font-bold mb-4">Change Password</h2>
          <form onSubmit={handlePasswordSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Old Password</label>
              <input
                type="password"
                name="oldPassword"
                value={passwords.oldPassword}
                onChange={handlePasswordChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
              Change Password
            </button>
          </form>
        </>
      ) : null}

      {/* Admin specific section */}
      {userRole === 'Admin' && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Admin Actions</h2>
          {/* Placeholder for Admin actions like user management */}
          <p>Admin actions will be listed here.</p>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
