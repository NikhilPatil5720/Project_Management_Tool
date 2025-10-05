import React, { useState, useEffect } from 'react';
import './Notification.css';

export default function Notification({ message, type = 'info', duration = 3000, onClose }) {
  const [isVisible, setIsVisible] = useState(true);

  console.log('Notification rendered with:', { message, type, duration });

  useEffect(() => {
    console.log('Notification mounted');
    const timer = setTimeout(() => {
      console.log('Notification timeout triggered');
      setIsVisible(false);
      onClose?.();
    }, duration);

    return () => {
      console.log('Notification cleanup');
      clearTimeout(timer);
    };
  }, [duration, onClose]);

  if (!isVisible) return null;

  const styles = {
    info: 'bg-blue-500 dark:bg-blue-600',
    success: 'bg-green-500 dark:bg-green-600',
    error: 'bg-red-500 dark:bg-red-600',
    warning: 'bg-yellow-500 dark:bg-yellow-600'
  };

  return (
    <div className="fixed top-4 right-4 z-50 min-w-[300px]">
      <div className={`${styles[type]} text-white px-6 py-4 rounded-lg shadow-2xl
        flex items-center justify-between animate-in slide-in-from-right-5`}>
        <div className="flex items-center space-x-3">
          {type === 'info' && (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          <span className="font-medium">{message}</span>
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            onClose?.();
          }}
          className="ml-4 hover:text-gray-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
              d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
