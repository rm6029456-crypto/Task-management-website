import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { projectsService } from '../../services/projects';
import { useAuth } from '../../contexts/AuthContext';
import {
    FaArrowLeft,
    FaEdit,
    FaTrash,
    FaCalendarAlt,
    FaUser,
    FaTasks,
    FaFileAlt,
    FaChartLine,
    FaClock
} from 'react-icons/fa';
import { Spinner } from 'react-bootstrap';

export default function ProjectDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchProject();
    }, [id]);

    const fetchProject = async () => {
        try {
            setLoading(true);
            const response = await projectsService.getProject(id);
            setProject(response.project || response);
        } catch (error) {
            console.error('Error fetching project:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this project?')) return;

        try {
            await projectsService.deleteProject(id);
            navigate('/projects');
        } catch (error) {
            console.error('Error deleting project:', error);
            alert('Failed to delete project');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-700';
            case 'in_progress': return 'bg-blue-100 text-blue-700';
            case 'completed': return 'bg-purple-100 text-purple-700';
            case 'proposed': return 'bg-yellow-100 text-yellow-700';
            case 'rejected': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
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

    if (!project) {
        return (
            <div className="glass rounded-3xl p-12 text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Project Not Found</h2>
                <p className="text-gray-500 mb-6">The project you're looking for doesn't exist.</p>
                <Link to="/projects" className="btn-premium inline-flex items-center gap-2">
                    <FaArrowLeft /> Back to Projects
                </Link>
            </div>
        );
    }

    const canEdit = user?.role === 'admin' || user?.role === 'coordinator' || project.student_id === user?.user_id;

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/projects')}
                        className="p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-all"
                    >
                        <FaArrowLeft className="text-xl" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold text-gray-900">{project.title}</h1>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(project.status)}`}>
                                {project.status.replace('_', ' ')}
                            </span>
                        </div>
                        <p className="text-gray-500">{project.domain}</p>
                    </div>
                </div>
                {canEdit && (
                    <div className="flex gap-3">
                        <Link
                            to={`/projects/${id}/edit`}
                            className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-all flex items-center gap-2"
                        >
                            <FaEdit /> Edit
                        </Link>
                        <button
                            onClick={handleDelete}
                            className="px-4 py-2 rounded-xl border border-red-200 text-red-600 font-bold hover:bg-red-50 transition-all flex items-center gap-2"
                        >
                            <FaTrash /> Delete
                        </button>
                    </div>
                )}
            </header>

            {/* Tabs */}
            <div className="glass rounded-3xl border border-white/40 overflow-hidden">
                <div className="flex border-b border-gray-100 bg-white/50">
                    {['overview', 'milestones', 'tasks', 'documents'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 px-6 py-4 font-bold capitalize transition-all ${activeTab === tab
                                ? 'text-primary-600 border-b-2 border-primary-600 bg-white'
                                : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="p-8">
                    {activeTab === 'overview' && (
                        <div className="space-y-8">
                            {/* Project Info Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="glass p-6 rounded-2xl border border-white/20">
                                    <div className="flex items-center gap-3 mb-3">
                                        <FaUser className="text-primary-600" />
                                        <h3 className="font-bold text-gray-900">Student</h3>
                                    </div>
                                    <p className="text-gray-700">{project.student?.full_name || 'Not assigned'}</p>
                                    <p className="text-sm text-gray-500">{project.student?.email}</p>
                                </div>

                                <div className="glass p-6 rounded-2xl border border-white/20">
                                    <div className="flex items-center gap-3 mb-3">
                                        <FaUser className="text-primary-600" />
                                        <h3 className="font-bold text-gray-900">Supervisor</h3>
                                    </div>
                                    <p className="text-gray-700">{project.supervisor?.full_name || 'Not assigned'}</p>
                                    <p className="text-sm text-gray-500">{project.supervisor?.email}</p>
                                </div>

                                <div className="glass p-6 rounded-2xl border border-white/20">
                                    <div className="flex items-center gap-3 mb-3">
                                        <FaCalendarAlt className="text-primary-600" />
                                        <h3 className="font-bold text-gray-900">Created</h3>
                                    </div>
                                    <p className="text-gray-700">{new Date(project.created_at).toLocaleDateString()}</p>
                                </div>

                                <div className="glass p-6 rounded-2xl border border-white/20">
                                    <div className="flex items-center gap-3 mb-3">
                                        <FaClock className="text-primary-600" />
                                        <h3 className="font-bold text-gray-900">Last Updated</h3>
                                    </div>
                                    <p className="text-gray-700">{new Date(project.updated_at).toLocaleDateString()}</p>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">Description</h3>
                                <p className="text-gray-700 leading-relaxed">{project.description || 'No description provided.'}</p>
                            </div>

                            {/* Technology Stack */}
                            {project.technology_stack && (
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3">Technology Stack</h3>
                                    <p className="text-gray-700 leading-relaxed">{project.technology_stack}</p>
                                </div>
                            )}

                            {/* Objectives */}
                            {project.objectives && (
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3">Objectives</h3>
                                    <p className="text-gray-700 leading-relaxed">{project.objectives}</p>
                                </div>
                            )}

                            {/* Deliverables */}
                            {project.deliverables && (
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3">Deliverables</h3>
                                    <p className="text-gray-700 leading-relaxed">{project.deliverables}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'milestones' && (
                        <div className="text-center py-12">
                            <FaChartLine className="text-5xl text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Milestones</h3>
                            <p className="text-gray-500">Milestone management coming soon...</p>
                        </div>
                    )}

                    {activeTab === 'tasks' && (
                        <div className="text-center py-12">
                            <FaTasks className="text-5xl text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Tasks</h3>
                            <p className="text-gray-500">Task management coming soon...</p>
                        </div>
                    )}

                    {activeTab === 'documents' && (
                        <div className="text-center py-12">
                            <FaFileAlt className="text-5xl text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Documents</h3>
                            <p className="text-gray-500">Document management coming soon...</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
