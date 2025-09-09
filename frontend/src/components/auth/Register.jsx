import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { authAPI } from '../../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    department: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState(null); // null=unknown, true/false
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameHint, setUsernameHint] = useState('');

  const { register, error, clearError } = useAuth();
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    clearError();
    setFieldErrors({});
    setFormError(null);
  }, [clearError]);

  // Debounced username check
  useEffect(() => {
    const value = formData.username.trim();
    if (!value) {
      setUsernameAvailable(null);
      setUsernameHint('');
      return;
    }
    setCheckingUsername(true);
    const t = setTimeout(async () => {
      try {
        const { data } = await authAPI.usernameAvailable(value);
        setUsernameAvailable(data.available);
        setUsernameHint(data.available ? 'Username is available' : 'Username is already taken');
      } catch (e) {
        setUsernameAvailable(null);
        setUsernameHint('');
      } finally {
        setCheckingUsername(false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [formData.username]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Remove cleared field error entirely so the banner doesn't show
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setFormError(null);
    clearError();
  };

  const passwordStrength = useMemo(() => {
    const pwd = formData.password || '';
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    const levels = ['Very weak', 'Weak', 'Okay', 'Good', 'Strong'];
    return { score, label: levels[score] };
  }, [formData.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setFieldErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    const result = await register(formData);
    console.debug('Register form result:', result);

    if (result.success) {
      navigate('/dashboard');
    } else {
      if (result.fieldErrors) {
        const apiFieldErrors = { ...result.fieldErrors };
        if (apiFieldErrors.confirm_password && !apiFieldErrors.confirmPassword) {
          apiFieldErrors.confirmPassword = apiFieldErrors.confirm_password;
        }
        setFieldErrors(apiFieldErrors);
      }
      if (result.error) {
        setFormError(result.error);
      }
    }

    setIsSubmitting(false);
  };

  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-600'];

  return (
    <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} py-12 px-4 sm:px-6 lg:px-8`}>
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className={`mt-6 text-center text-3xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Create your account
          </h2>
          <p className={`mt-2 text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Or{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              sign in to your existing account
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {(formError || error || Object.keys(fieldErrors).length > 0) && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg dark:bg-red-900 dark:border-red-700 dark:text-red-200">
              {(formError || error) && <div>{formError || error}</div>}
              {Object.keys(fieldErrors).length > 0 && (
                <ul className="mt-2 list-disc list-inside text-sm">
                  {fieldErrors.username && <li>Username: {fieldErrors.username}</li>}
                  {fieldErrors.password && <li>Password: {fieldErrors.password}</li>}
                  {fieldErrors.email && <li>Email: {fieldErrors.email}</li>}
                  {fieldErrors.first_name && <li>First name: {fieldErrors.first_name}</li>}
                  {fieldErrors.last_name && <li>Last name: {fieldErrors.last_name}</li>}
                  {fieldErrors.confirmPassword && <li>Confirm password: {fieldErrors.confirmPassword}</li>}
                  {fieldErrors.department && <li>Department: {fieldErrors.department}</li>}
                  {fieldErrors.non_field_errors && <li>{fieldErrors.non_field_errors}</li>}
                </ul>
              )}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="first_name" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  First Name
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  required
                  value={formData.first_name}
                  onChange={handleChange}
                  className={`input-field mt-1 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''}`}
                  placeholder="Enter your first name"
                />
                {fieldErrors.first_name && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.first_name}</p>
                )}
              </div>

              <div>
                <label htmlFor="last_name" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Last Name
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  required
                  value={formData.last_name}
                  onChange={handleChange}
                  className={`input-field mt-1 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''}`}
                  placeholder="Enter your last name"
                />
                {fieldErrors.last_name && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.last_name}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="username" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                className={`input-field mt-1 ${fieldErrors.username ? 'border-red-500' : ''} ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''}`}
                placeholder="Enter your username"
              />
              <div className="mt-1 text-xs">
                {checkingUsername && <span className="text-gray-500">Checking availability…</span>}
                {!checkingUsername && usernameHint && (
                  <span className={usernameAvailable ? 'text-green-600' : 'text-red-600'}>{usernameHint}</span>
                )}
              </div>
              {fieldErrors.username && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.username}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className={`input-field mt-1 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''}`}
                placeholder="Enter your email"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="department" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Department
              </label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={`input-field mt-1 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
              >
                <option value="">Select Department</option>
                <option value="Management">Management</option>
                <option value="Development">Development</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Support">Support</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
              </select>
              {fieldErrors.department && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.department}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className={`input-field mt-1 pr-10 ${fieldErrors.password ? 'border-red-500' : ''} ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''}`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-2 flex items-center text-sm text-gray-500"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {/* Strength meter */}
              <div className="mt-2">
                <div className="h-1 w-full bg-gray-200 rounded">
                  <div className={`h-1 ${strengthColors[passwordStrength.score]} rounded`} style={{ width: `${(passwordStrength.score / 4) * 100}%` }} />
                </div>
                <div className="mt-1 text-xs text-gray-500">Strength: {passwordStrength.label}</div>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`input-field mt-1 pr-10 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''}`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute inset-y-0 right-2 flex items-center text-sm text-gray-500"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full flex justify-center py-3">
              {isSubmitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
              ) : (
                'Create Account'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register; 