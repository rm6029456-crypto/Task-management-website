import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { tasksService } from '../../services/tasks';
import { projectsService } from '../../services/projects';
import { usersService } from '../../services/users';
import { FaArrowLeft, FaSave, FaUser, FaCalendarAlt, FaFlag } from 'react-icons/fa';
import { Spinner } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';

const taskSchema = z.object({
    title: z.string().min(3, 'Title is required'),
    description: z.string().optional(),
    project_id: z.string().min(1, 'Project is required'),
    milestone_id: z.string().min(1, 'Milestone is required'),
    assigned_to: z.string().min(1, 'Assignee is required'),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    status: z.enum(['todo', 'in_progress', 'review', 'completed']).default('todo'),
    due_date: z.string().optional(),
    estimated_hours: z.string().optional(),
});

export default function TaskForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [projects, setProjects] = useState([]);
    const [milestones, setMilestones] = useState([]);
    const [users, setUsers] = useState([]);
    const isEditMode = Boolean(id);

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
        reset,
    } = useForm({
        resolver: zodResolver(taskSchema),
        defaultValues: {
            priority: 'medium',
            status: 'todo',
        },
    });

    const selectedProjectId = watch('project_id');

    useEffect(() => {
        fetchInitialData();
        if (isEditMode) {
            fetchTask();
        }
    }, [id]);

    useEffect(() => {
        if (selectedProjectId) {
            fetchMilestones(selectedProjectId);
        } else {
            setMilestones([]);
        }
    }, [selectedProjectId]);

    const fetchInitialData = async () => {
        try {
            const [projectsRes, usersRes] = await Promise.all([
                projectsService.getProjects(),
                usersService.getUsers()
            ]);
            setProjects(projectsRes.projects || []);
            setUsers(usersRes.users || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchMilestones = async (projectId) => {
        try {
            const response = await projectsService.getMilestones(projectId);
            setMilestones(response.milestones || []);
        } catch (error) {
            console.error('Error fetching milestones:', error);
        }
    };

    const fetchTask = async () => {
        try {
            setLoading(true);
            const response = await tasksService.getTask(id);
            const task = response.task || response;

            // We need to fetch the project ID for this task's milestone
            // This assumes task has milestone_id. We might need to fetch the milestone to get project_id first
            // For now, let's assume we can get it from the task or just don't preload it perfectly if complex

            reset({
                ...task,
                project_id: task.project_id?.toString() || '', // You might need to update backend to return project_id
                assigned_to: task.assigned_to?.toString(),
                milestone_id: task.milestone_id?.toString(),
                due_date: task.due_date ? task.due_date.split('T')[0] : '',
                estimated_hours: task.estimated_hours?.toString(),
            });
        } catch (error) {
            console.error('Error fetching task:', error);
        } finally {
            setLoading(false);
        }
    };

    const onSubmit = async (data) => {
        try {
            setSubmitting(true);
            const taskData = {
                ...data,
                assigned_to: parseInt(data.assigned_to),
                milestone_id: parseInt(data.milestone_id),
                estimated_hours: data.estimated_hours ? parseFloat(data.estimated_hours) : null,
            };

            if (isEditMode) {
                await tasksService.updateTask(id, taskData);
            } else {
                await tasksService.createTask(taskData);
            }
            navigate('/tasks');
        } catch (error) {
            console.error('Error saving task:', error);
            alert(error.error || 'Failed to save task');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24">
                <Spinner animation="border" variant="primary" className="mb-4" />
                <p className="text-gray-500 font-medium">Loading task...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/tasks')}
                        className="p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-all"
                    >
                        <FaArrowLeft className="text-xl" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {isEditMode ? 'Edit Task' : 'Create New Task'}
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {isEditMode ? 'Update task details' : 'Create and assign a new task'}
                        </p>
                    </div>
                </div>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} className="glass rounded-3xl p-8 border border-white/40">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Project Selection */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Project <span className="text-red-500">*</span>
                        </label>
                        <select
                            {...register('project_id')}
                            className="input-premium"
                            disabled={isEditMode} // Assuming we don't move tasks between projects easily
                        >
                            <option value="">-- Select Project --</option>
                            {projects.map(p => (
                                <option key={p.project_id} value={p.project_id}>{p.title}</option>
                            ))}
                        </select>
                        {errors.project_id && <p className="text-red-500 text-xs mt-1">{errors.project_id.message}</p>}
                    </div>

                    {/* Milestone Selection */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Milestone <span className="text-red-500">*</span>
                        </label>
                        <select
                            {...register('milestone_id')}
                            className="input-premium"
                            disabled={!selectedProjectId}
                        >
                            <option value="">-- Select Milestone --</option>
                            {milestones.map(m => (
                                <option key={m.milestone_id} value={m.milestone_id}>{m.title}</option>
                            ))}
                        </select>
                        {milestones.length === 0 && selectedProjectId && (
                            <p className="text-yellow-600 text-xs mt-1">No milestones found for this project. Please create a milestone first.</p>
                        )}
                        {errors.milestone_id && <p className="text-red-500 text-xs mt-1">{errors.milestone_id.message}</p>}
                    </div>

                    {/* Title */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Task Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('title')}
                            className="input-premium"
                            placeholder="Enter task title"
                        />
                        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Description
                        </label>
                        <textarea
                            {...register('description')}
                            rows={3}
                            className="input-premium"
                            placeholder="Describe the task"
                        />
                    </div>

                    {/* Assign To */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                            <FaUser className="text-primary-600" /> Assign To <span className="text-red-500">*</span>
                        </label>
                        <select {...register('assigned_to')} className="input-premium">
                            <option value="">-- Select User --</option>
                            {users.map(u => (
                                <option key={u.user_id} value={u.user_id}>{u.full_name || u.username} ({u.role})</option>
                            ))}
                        </select>
                        {errors.assigned_to && <p className="text-red-500 text-xs mt-1">{errors.assigned_to.message}</p>}
                    </div>

                    {/* Due Date */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                            <FaCalendarAlt className="text-primary-600" /> Due Date
                        </label>
                        <input
                            type="date"
                            {...register('due_date')}
                            className="input-premium"
                        />
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                            <FaFlag className="text-primary-600" /> Priority
                        </label>
                        <select {...register('priority')} className="input-premium">
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                        </select>
                    </div>

                    {/* Estimated Hours */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Estimated Hours
                        </label>
                        <input
                            type="number"
                            step="0.5"
                            {...register('estimated_hours')}
                            className="input-premium"
                            placeholder="e.g. 8.5"
                        />
                    </div>
                </div>

                <div className="flex items-center justify-end gap-4 mt-8 pt-6 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={() => navigate('/tasks')}
                        className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn-premium py-2.5 px-6 flex items-center gap-2"
                    >
                        {submitting ? (
                            <>
                                <Spinner animation="border" size="sm" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <FaSave />
                                {isEditMode ? 'Update Task' : 'Create Task'}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
