import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usersService } from '../services/users';
import { FaUser, FaEnvelope, FaIdCard, FaCamera, FaSave, FaShieldAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.full_name || user?.fullName || user?.name || '',
    email: user?.email || '',
    department: user?.department || '',
    phone: user?.phone || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await usersService.updateProfile(formData);
      toast.success('Profile updated successfully!');
      // Update user in context if needed
      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }
    } catch (error) {
      toast.error(error.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>
        <p className="text-gray-500 mt-1">Manage your personal information and security preferences.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Avatar & Quick Info */}
        <div className="space-y-6">
          <div className="glass p-8 rounded-3xl text-center">
            <div className="relative inline-block">
              <div className="h-32 w-32 rounded-3xl bg-primary-100 text-primary-600 flex items-center justify-center text-5xl font-bold mb-4 mx-auto border-4 border-white shadow-xl">
                {(formData.full_name || 'U').charAt(0)}
              </div>
              <button className="absolute bottom-2 right-2 p-2 bg-white rounded-xl shadow-lg text-primary-600 hover:bg-primary-50 transition-colors">
                <FaCamera />
              </button>
            </div>
            <h2 className="text-xl font-bold text-gray-900">{formData.full_name}</h2>
            <p className="text-sm text-gray-500 capitalize">{user?.role || 'Member'}</p>

            <div className="mt-6 pt-6 border-t border-gray-100 flex justify-around">
              <div className="text-center">
                <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Rank</p>
                <p className="font-bold text-primary-600 italic">Gold</p>
              </div>
              <div className="text-center">
                <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Projects</p>
                <p className="font-bold text-gray-900">3</p>
              </div>
            </div>
          </div>

          <div className="glass p-6 rounded-3xl">
            <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-4 text-sm">
              <FaShieldAlt className="text-primary-600" /> Account Security
            </h3>
            <button className="w-full text-left p-3 rounded-xl border border-gray-100 text-sm font-medium hover:bg-white/60 transition-colors flex justify-between items-center group">
              Change Password
              <span className="text-primary-600 group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="glass p-8 rounded-3xl space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <FaUser className="text-primary-600" /> Full Name
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className="input-premium"
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <FaEnvelope className="text-primary-600" /> Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="input-premium bg-gray-50/50 cursor-not-allowed opacity-70"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="input-premium"
                  placeholder="e.g. Computer Science"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  Phone
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input-premium"
                  placeholder="Phone number"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100">
              <button
                type="submit"
                disabled={loading}
                className="btn-premium flex items-center gap-2 px-8"
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><FaSave /> Save Changes</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
