import React from 'react';

export default function OnlineUsers({ users, projectMembers }) {
  return (
    <div className="flex items-center space-x-3">
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium text-gray-600">{Array.from(users).length} online</span>
      </div>
      <div className="flex -space-x-2">
        {Array.from(users).slice(0, 5).map(userId => {
          const member = projectMembers?.find(m => m._id === userId);
          return (
            <div
              key={userId}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border-2 border-white shadow-lg transform hover:scale-110 transition-transform"
              style={{ 
                background: `linear-gradient(135deg, hsl(${(member?.name?.charCodeAt(0) || 0) * 30 % 360}, 70%, 50%), hsl(${(member?.name?.charCodeAt(0) || 0) * 30 + 60 % 360}, 70%, 60%))`
              }}
              title={member?.name || 'Unknown user'}
            >
              <span className="text-sm font-bold text-white">
                {member?.name?.charAt(0)?.toUpperCase() || '?'}
              </span>
              <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
            </div>
          );
        })}
        {Array.from(users).length > 5 && (
          <div className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 border-2 border-white shadow-lg">
            <span className="text-sm font-bold text-gray-600">
              +{Array.from(users).length - 5}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
