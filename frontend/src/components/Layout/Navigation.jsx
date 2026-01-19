import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaProjectDiagram, FaUserCircle, FaSignOutAlt, FaColumns, FaTasks } from 'react-icons/fa';

export default function Navigation() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: FaColumns },
    { path: '/projects', label: 'Projects', icon: FaProjectDiagram },
    { path: '/tasks', label: 'Tasks', icon: FaTasks },
    { path: '/profile', label: 'Profile', icon: FaUserCircle },
  ];

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/20 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-gray-900 hover:text-primary-600 transition-colors">
          <div className="bg-primary-600 p-2 rounded-lg text-white shadow-lg">
            <FaProjectDiagram />
          </div>
          <span className="hidden sm:inline">FYP Management</span>
        </Link>

        <div className="flex items-center gap-8">
          {isAuthenticated && (
            <div className="hidden md:flex items-center gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-link-premium ${location.pathname === link.path ? 'text-primary-600 after:scale-x-100' : ''}`}
                >
                  <span className="flex items-center gap-2">
                    <link.icon className="text-sm" /> {link.label}
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-bold text-gray-900">{user?.fullName || user?.name || 'User'}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role || 'Member'}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all"
                  title="Logout"
                >
                  <FaSignOutAlt className="text-xl" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-sm font-semibold text-gray-900 hover:text-primary-600 transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="btn-premium py-2 px-5 text-sm">
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
