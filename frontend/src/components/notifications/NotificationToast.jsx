import React from 'react';
import { toast } from 'react-toastify';
import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, PencilIcon, CheckIcon, BellIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../contexts/ThemeContext';

const NotificationToast = ({ notification, onViewTask }) => {
  const { isDarkMode } = useTheme();

  const getNotificationIcon = () => {
    switch (notification.notification_type) {
      case 'task_assigned':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'task_updated':
        return <PencilIcon className="h-5 w-5 text-blue-500" />;
      case 'task_completed':
        return <CheckIcon className="h-5 w-5 text-green-500" />;
      default:
        return <BellIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const getType = (notificationType) => {
    switch (notificationType) {
      case 'task_assigned':
        return 'success';
      case 'task_updated':
        return 'info';
      case 'task_completed':
        return 'success';
      default:
        return 'info';
    }
  };

  const handleViewTask = () => {
    if (notification.task_id && onViewTask) {
      onViewTask(notification.task_id);
    }
  };

  const ToastContent = () => (
    <div className="flex items-start space-x-3">
      {getNotificationIcon()}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          {notification.title}
        </p>
        <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
          {notification.message}
        </p>
        {notification.task_id && (
          <button
            onClick={handleViewTask}
            className={`mt-2 text-xs font-medium ${
              isDarkMode 
                ? 'text-blue-400 hover:text-blue-300' 
                : 'text-blue-600 hover:text-blue-800'
            }`}
          >
            View Task →
          </button>
        )}
      </div>
    </div>
  );

  return toast(<ToastContent />, {
    type: getType(notification.type),
    position: "top-right",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    theme: isDarkMode ? 'dark' : 'light',
  });
};

export default NotificationToast; 