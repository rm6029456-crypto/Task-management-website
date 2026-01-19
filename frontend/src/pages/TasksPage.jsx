import React, { useState, useEffect } from 'react';
import { tasksService } from '../services/tasks';
import { FaTasks, FaSearch, FaFilter, FaPlus, FaCalendarAlt, FaUser } from 'react-icons/fa';
import { Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchTasks();
    }, [statusFilter]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const response = await tasksService.getTasks({
                page: 1,
                per_page: 50,
                status: statusFilter
            });
            setTasks(response.tasks || []);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return 'bg-red-100 text-red-700';
            case 'high': return 'bg-orange-100 text-orange-700';
            case 'medium': return 'bg-yellow-100 text-yellow-700';
            case 'low': return 'bg-green-100 text-green-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-700';
            case 'in_progress': return 'bg-blue-100 text-blue-700';
            case 'review': return 'bg-purple-100 text-purple-700';
            case 'todo': return 'bg-gray-100 text-gray-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
                    <p className="text-gray-500 mt-1">Manage and track all your tasks.</p>
                </div>
                <Link to="/tasks/new" className="btn-premium flex items-center gap-2 px-6 py-3">
                    <FaPlus /> New Task
                </Link>
            </header>

            {/* Filters */}
            <div className="glass p-6 rounded-3xl flex flex-col md:flex-row gap-4 items-center justify-between border border-white/40">
                <form className="relative w-full md:w-96 group">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-600 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        className="input-premium pl-12 py-2.5"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </form>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-600">
                        <FaFilter className="text-primary-600" /> Filter:
                    </div>
                    <select
                        className="input-premium py-2 md:w-48"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="review">Review</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-24">
                    <Spinner animation="border" variant="primary" className="mb-4" />
                    <p className="text-gray-500 font-medium">Loading tasks...</p>
                </div>
            ) : tasks.length === 0 ? (
                <div className="glass rounded-3xl p-12 text-center animate-slide-up">
                    <div className="inline-flex p-6 rounded-full bg-gray-50 text-gray-400 mb-6">
                        <FaTasks className="text-5xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">No Tasks Found</h2>
                    <p className="text-gray-500 max-w-md mx-auto mb-8">
                        There are no tasks matching your current filters.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
                    {tasks.map((task) => (
                        <Link
                            key={task.id}
                            to={`/tasks/${task.id}/edit`}
                            className="glass rounded-3xl p-6 border border-white/20 hover:shadow-2xl transition-all block group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-primary-600 transition-colors">
                                    {task.title}
                                </h3>
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getPriorityColor(task.priority)}`}>
                                    {task.priority}
                                </span>
                            </div>

                            <p className="text-gray-500 text-sm line-clamp-2 mb-4">
                                {task.description || 'No description provided.'}
                            </p>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <FaUser className="text-primary-500" />
                                    <span className="font-medium">Assigned:</span> {task.assigned_to_username || 'Unassigned'}
                                </div>
                                {task.due_date && (
                                    <div className="flex items-center gap-2 text-xs text-gray-600">
                                        <FaCalendarAlt className="text-primary-500" />
                                        <span className="font-medium">Due:</span> {new Date(task.due_date).toLocaleDateString()}
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(task.status)}`}>
                                    {task.status.replace('_', ' ')}
                                </span>
                                <span className="text-xs font-bold text-primary-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                    Edit Task →
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
