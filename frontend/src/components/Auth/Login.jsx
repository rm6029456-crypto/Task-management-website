import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FaSignInAlt, FaEnvelope, FaLock, FaArrowRight } from 'react-icons/fa';

const loginSchema = yup.object({
  email: yup.string().email('Invalid email format').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

const Login = () => {
  const { login, error: authError } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setLocalError('');
      await login(data);
      navigate('/dashboard');
    } catch (error) {
      setLocalError(error.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md lg:max-w-lg">
        <div className="glass rounded-3xl overflow-hidden shadow-2xl border border-white/20">
          <div className="bg-gradient-to-r from-primary-600 to-blue-600 p-8 text-white text-center">
            <h2 className="text-3xl font-bold flex items-center justify-center gap-3 mb-2">
              <FaSignInAlt className="text-2xl" /> Login
            </h2>
            <p className="text-blue-100 opacity-90">Welcome back! Please enter your details.</p>
          </div>

          <div className="p-8 lg:p-12 bg-white/40">
            {(authError || localError) && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-center animate-shake">
                {authError || localError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <FaEnvelope className="text-primary-600" /> Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  className={`input-premium ${errors.email ? 'border-red-500 ring-red-500/10' : ''}`}
                  {...register('email')}
                />
                {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <FaLock className="text-primary-600" /> Password
                  </label>
                  <Link to="/forgot-password" size="sm" className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
                    Forgot Password?
                  </Link>
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  className={`input-premium ${errors.password ? 'border-red-500 ring-red-500/10' : ''}`}
                  {...register('password')}
                />
                {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-premium flex items-center justify-center gap-2 py-4"
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Sign In <FaArrowRight className="text-sm" /></>
                )}
              </button>
            </form>

            <div className="mt-10 pt-8 border-t border-gray-200/50 text-center text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-primary-600 hover:text-primary-700 transition-colors">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;