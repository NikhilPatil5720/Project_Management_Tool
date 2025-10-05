import React from 'react';

export default function OnlineUsers({ users, projectMembers }) {
  return (
    <div className="flex items-center space-x-2 bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm transition-colors duration-200">
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Online Users:</h3>
      <div className="flex -space-x-2">
        {Array.from(users).map(userId => {
          const member = projectMembers?.find(m => m._id === userId);
          return (
            <div
              key={userId}
              className="relative inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-500 dark:bg-blue-600 border-2 border-white dark:border-gray-800"
              title={member?.name || 'Unknown user'}
            >
              <span className="text-xs font-medium text-white">
                {member?.name?.charAt(0)?.toUpperCase() || '?'}
              </span>
              <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-400 dark:bg-green-500 rounded-full border border-white dark:border-gray-800"></span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
