import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { XMarkIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const TaskModal = ({ task, users, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'assigned',
    assigned_to: '',
    due_date: '',
  });
  const [errors, setErrors] = useState({});
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('all');
  const { isDarkMode } = useTheme();
  const { user: currentUser, isAdmin, isManager } = useAuth();

  // Debug: Log user permissions
  console.log('TaskModal - currentUser:', currentUser);
  console.log('TaskModal - isAdmin:', isAdmin);
  console.log('TaskModal - isManager:', isManager);

  const isEditing = !!task;

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        status: task.status || 'assigned',
        assigned_to: task.assigned_to || '',
        due_date: task.due_date ? task.due_date.split('T')[0] : '',
      });
    }
  }, [task]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    if (!formData.assigned_to) {
      newErrors.assigned_to = 'Please assign the task to someone';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    const submitData = {
      ...formData,
      assigned_to: parseInt(formData.assigned_to) || null,
    };
    
    // Convert date string to datetime string for backend
    if (formData.due_date) {
      submitData.due_date = `${formData.due_date}T23:59:59Z`;
    }
    
    // Debug: Log the data being sent
    console.log('Submitting task data:', submitData);
    console.log('assigned_to type:', typeof submitData.assigned_to);
    console.log('assigned_to value:', submitData.assigned_to);
    
    if (isEditing) {
      onSubmit(task.id, submitData);
    } else {
      onSubmit(submitData);
    }
  };

  // Filter users based on search term and role filter
  const filteredUsers = users.filter(user => {
    const fullName = user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim();
    const matchesSearch = fullName.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                         user.username?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(userSearchTerm.toLowerCase());
    
    const matchesRole = selectedRoleFilter === 'all' || user.role === selectedRoleFilter;
    
    return matchesSearch && matchesRole;
  });

  // Debug: Log users data
  console.log('TaskModal - users prop:', users);
  console.log('TaskModal - filteredUsers:', filteredUsers);
  console.log('TaskModal - users length:', users?.length);
  console.log('TaskModal - filteredUsers length:', filteredUsers?.length);

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'manager':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'employee':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'viewer':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  const getUserDisplayName = (user) => {
    // Backend sends full_name, but also check for separate first_name/last_name for compatibility
    if (user.full_name) {
      return user.full_name;
    }
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
    return fullName || user.username;
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white dark:bg-gray-800">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h3>
            <button
              onClick={onClose}
              className={`p-1 rounded-full ${isDarkMode ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`input-field ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''} ${errors.title ? 'border-red-500' : ''}`}
                placeholder="Enter task title"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className={`input-field ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''} ${errors.description ? 'border-red-500' : ''}`}
                placeholder="Enter task description"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.description}</p>
              )}
            </div>

            {/* Priority and Status */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className={`input-field ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              
              <div>
                <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={`input-field ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
                >
                  <option value="assigned">Assigned</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {/* Assigned To - Enhanced for Admin */}
            <div>
              <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                Assign To *
              </label>
              
              {/* User Search and Filter */}
              {(isAdmin || isManager) && (
                <div className="mb-3 space-y-2">
                  {/* Search */}
                  <div className="relative">
                    <MagnifyingGlassIcon className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`} />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={userSearchTerm}
                      onChange={(e) => setUserSearchTerm(e.target.value)}
                      className={`pl-10 pr-3 py-2 w-full text-sm border rounded-lg ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
                    />
                  </div>
                  
                  {/* Role Filter */}
                  <div>
                    <select
                      value={selectedRoleFilter}
                      onChange={(e) => setSelectedRoleFilter(e.target.value)}
                      className={`text-sm border rounded-lg px-3 py-2 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                    >
                      <option value="all">All Roles</option>
                      <option value="admin">Admins</option>
                      <option value="manager">Managers</option>
                      <option value="employee">Employees</option>
                      <option value="viewer">Viewers</option>
                    </select>
                  </div>
                </div>
              )}
              
              {/* User Selection */}
              <select
                name="assigned_to"
                value={formData.assigned_to}
                onChange={handleChange}
                className={`input-field ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : ''} ${errors.assigned_to ? 'border-red-500' : ''}`}
              >
                <option value="">Select a user</option>
                {filteredUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {getUserDisplayName(user)} ({user.role})
                  </option>
                ))}
              </select>
              
              {/* Debug: Show user selection info */}
              <div className="text-xs text-gray-500 mt-1">
                Debug: {filteredUsers.length} users available, currentUser: {currentUser?.username}, isAdmin: {isAdmin}, isManager: {isManager}
              </div>
              
              {/* User List Preview for Admin */}
              {(isAdmin || isManager) && filteredUsers.length > 0 && (
                <div className="mt-2 max-h-32 overflow-y-auto">
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mb-1`}>
                    Available users ({filteredUsers.length}):
                  </p>
                  <div className="space-y-1">
                    {filteredUsers.slice(0, 5).map((user) => (
                      <div
                        key={user.id}
                        className={`text-xs p-1 rounded ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                      >
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                          {user.role}
                        </span>
                        <span className={`ml-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {getUserDisplayName(user)}
                        </span>
                      </div>
                    ))}
                    {filteredUsers.length > 5 && (
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        ... and {filteredUsers.length - 5} more
                      </p>
                    )}
                  </div>
                </div>
              )}
              
              {errors.assigned_to && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.assigned_to}</p>
              )}
            </div>

            {/* Due Date */}
            <div>
              <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                Due Date
              </label>
              <input
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                className={`input-field ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
              >
                {isEditing ? 'Update Task' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskModal; 