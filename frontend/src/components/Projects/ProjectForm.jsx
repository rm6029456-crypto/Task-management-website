import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { projectsService } from '../../services/projects';
import { usersService } from '../../services/users';
import { FaArrowLeft, FaSave, FaProjectDiagram, FaUserTie } from 'react-icons/fa';
import { Spinner } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';

const projectSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title too long'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    domain: z.string().min(2, 'Domain is required'),
    technology_stack: z.string().optional(),
    objectives: z.string().optional(),
    deliverables: z.string().optional(),
    status: z.enum(['proposed', 'approved', 'in_progress', 'completed', 'rejected']).default('proposed'),
    supervisor_id: z.string().optional(),
});

export default function ProjectForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [supervisors, setSupervisors] = useState([]);
    const isEditMode = Boolean(id);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
    } = useForm({
        resolver: zodResolver(projectSchema),
        defaultValues: {
            status: 'proposed',
            supervisor_id: '',
        },
    });

    useEffect(() => {
        fetchSupervisors();
        if (isEditMode) {
            fetchProject();
        }
    }, [id]);

    const fetchSupervisors = async () => {
        try {
            const response = await usersService.getUsers({ role: 'supervisor' });
            setSupervisors(response.users || []);
        } catch (error) {
            console.error('Error fetching supervisors:', error);
        }
    };

    const fetchProject = async () => {
        try {
            setLoading(true);
            const response = await projectsService.getProject(id);
            const project = response.project || response;
            reset(project);
            // Set supervisor_id if exists
            if (project.supervisor_id) {
                setValue('supervisor_id', project.supervisor_id.toString());
            }
        } catch (error) {
            console.error('Error fetching project:', error);
        } finally {
            setLoading(false);
        }
    };

    const onSubmit = async (data) => {
        try {
            setSubmitting(true);
            // Convert supervisor_id to integer if provided
            const projectData = {
                ...data,
                supervisor_id: data.supervisor_id ? parseInt(data.supervisor_id) : null,
            };
            if (isEditMode) {
                await projectsService.updateProject(id, projectData);
            } else {
                await projectsService.createProject(projectData);
            }
            navigate('/projects');
        } catch (error) {
            console.error('Error saving project:', error);
            alert(error.error || 'Failed to save project');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24">
                <Spinner animation="border" variant="primary" className="mb-4" />
                <p className="text-gray-500 font-medium">Loading project...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/projects')}
                        className="p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-all"
                    >
                        <FaArrowLeft className="text-xl" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {isEditMode ? 'Edit Project' : 'Create New Project'}
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {isEditMode ? 'Update project details' : 'Fill in the details to create a new project'}
                        </p>
                    </div>
                </div>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} className="glass rounded-3xl p-8 border border-white/40">
                <div className="space-y-6">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Project Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('title')}
                            className="input-premium"
                            placeholder="Enter project title"
                        />
                        {errors.title && (
                            <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            {...register('description')}
                            rows={4}
                            className="input-premium"
                            placeholder="Describe your project"
                        />
                        {errors.description && (
                            <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
                        )}
                    </div>

                    {/* Domain */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Domain <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('domain')}
                            className="input-premium"
                            placeholder="e.g., Web Development, AI/ML, Mobile Apps"
                        />
                        {errors.domain && (
                            <p className="text-red-500 text-xs mt-1">{errors.domain.message}</p>
                        )}
                    </div>

                    {/* Technology Stack */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Technology Stack
                        </label>
                        <textarea
                            {...register('technology_stack')}
                            rows={3}
                            className="input-premium"
                            placeholder="e.g., React, Node.js, PostgreSQL, Docker"
                        />
                    </div>

                    {/* Objectives */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Objectives
                        </label>
                        <textarea
                            {...register('objectives')}
                            rows={3}
                            className="input-premium"
                            placeholder="What are the main objectives of this project?"
                        />
                    </div>

                    {/* Deliverables */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Deliverables
                        </label>
                        <textarea
                            {...register('deliverables')}
                            rows={3}
                            className="input-premium"
                            placeholder="What will be delivered at the end of this project?"
                        />
                    </div>

                    {/* Status */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Status
                        </label>
                        <select {...register('status')} className="input-premium">
                            <option value="proposed">Proposed</option>
                            <option value="approved">Approved</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    {/* Supervisor Assignment - Only for coordinators/admins */}
                    {(user?.role === 'admin' || user?.role === 'coordinator') && (
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                <FaUserTie className="text-primary-600" />
                                Assign Supervisor
                            </label>
                            <select {...register('supervisor_id')} className="input-premium">
                                <option value="">-- Select Supervisor --</option>
                                {supervisors.map((supervisor) => (
                                    <option key={supervisor.user_id} value={supervisor.user_id}>
                                        {supervisor.full_name} ({supervisor.email})
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-500 mt-1">
                                Assign a supervisor to guide this project
                            </p>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-4 mt-8 pt-6 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={() => navigate('/projects')}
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
                                {isEditMode ? 'Update Project' : 'Create Project'}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
