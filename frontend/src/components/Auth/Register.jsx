import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FaUserPlus, FaEnvelope, FaLock, FaUser, FaArrowRight } from 'react-icons/fa';

const registerSchema = yup.object({
    username: yup.string().required('Username is required').min(3, 'Username must be at least 3 characters'),
    fullName: yup.string().required('Full name is required'),
    email: yup.string().email('Invalid email format').required('Email is required'),
    password: yup.string()
        .min(8, 'Password must be at least 8 characters')
        .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
        .matches(/[0-9]/, 'Password must contain at least one number')
        .matches(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character')
        .required('Password is required'),
    confirmPassword: yup.string()
        .oneOf([yup.ref('password'), null], 'Passwords must match')
        .required('Confirm password is required'),
    role: yup.string().oneOf(['student', 'supervisor', 'coordinator'], 'Invalid role').required('Role is required'),
});

const Register = () => {
    const { register: authRegister, error: authError } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [localError, setLocalError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(registerSchema),
        defaultValues: {
            role: 'student'
        }
    });

    const onSubmit = async (data) => {
        try {
            setLoading(true);
            setLocalError('');
            // Map fields to match backend expectations
            const registrationData = {
                username: data.username,
                email: data.email,
                password: data.password,
                full_name: data.fullName,
                role: data.role
            };
            await authRegister(registrationData);
            navigate('/dashboard');
        } catch (error) {
            setLocalError(error.error || 'Registration failed. Please try again.');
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
                            <FaUserPlus className="text-2xl" /> Create Account
                        </h2>
                        <p className="text-blue-100 opacity-90">Join the FYP Management System today.</p>
                    </div>

                    <div className="p-8 lg:p-12 bg-white/40">
                        {(authError || localError) && (
                            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-center">
                                {authError || localError}
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
                                    <FaUser className="text-primary-600" /> Username
                                </label>
                                <input
                                    type="text"
                                    placeholder="johndoe123"
                                    className={`input-premium ${errors.username ? 'border-red-500 ring-red-500/10' : ''}`}
                                    {...register('username')}
                                />
                                {errors.username && <p className="mt-1 text-sm text-red-500">{errors.username.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
                                    <FaUser className="text-primary-600" /> Full Name
                                </label>
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    className={`input-premium ${errors.fullName ? 'border-red-500 ring-red-500/10' : ''}`}
                                    {...register('fullName')}
                                />
                                {errors.fullName && <p className="mt-1 text-sm text-red-500">{errors.fullName.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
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
                                <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
                                    <FaLock className="text-primary-600" /> Password
                                </label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className={`input-premium ${errors.password ? 'border-red-500 ring-red-500/10' : ''}`}
                                    {...register('password')}
                                />
                                {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
                                    <FaLock className="text-primary-600 opacity-50" /> Confirm Password
                                </label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className={`input-premium ${errors.confirmPassword ? 'border-red-500 ring-red-500/10' : ''}`}
                                    {...register('confirmPassword')}
                                />
                                {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Role</label>
                                <select
                                    className={`input-premium ${errors.role ? 'border-red-500 ring-red-500/10' : ''}`}
                                    {...register('role')}
                                >
                                    <option value="student">Student</option>
                                    <option value="supervisor">Supervisor</option>
                                    <option value="coordinator">Coordinator</option>
                                </select>
                                {errors.role && <p className="mt-1 text-sm text-red-500">{errors.role.message}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-premium flex items-center justify-center gap-2 py-4 mt-4"
                            >
                                {loading ? (
                                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>Create Account <FaArrowRight className="text-sm" /></>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 pt-6 border-t border-gray-200/50 text-center text-gray-600">
                            Already have an account?{' '}
                            <Link to="/login" className="font-bold text-primary-600 hover:text-primary-700 transition-colors">
                                Sign In
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
