import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Badge, Spinner } from 'react-bootstrap';
import { projectsService } from '../../services/projects';
import { FaSearch, FaProjectDiagram, FaPlus, FaFilter, FaArrowRight, FaCalendarAlt, FaUser } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchProjects();
  }, [statusFilter]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectsService.getProjects({
        page: 1,
        per_page: 50,
        status: statusFilter,
        search: searchTerm
      });
      setProjects(response.projects || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProjects();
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

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-500 mt-1">Manage and track all final year projects.</p>
        </div>
        {user?.role === 'student' && (
          <div className="flex gap-3">
            <Link to="/projects/new" className="btn-premium py-2 px-5 flex items-center gap-2">
              <FaPlus /> New Project
            </Link>
          </div>
        )}
      </header>

      {/* Filters and Search */}
      <div className="glass p-6 rounded-3xl flex flex-col md:flex-row gap-4 items-center justify-between border border-white/40">
        <form onSubmit={handleSearch} className="relative w-full md:w-96 group">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-600 transition-colors" />
          <input
            type="text"
            placeholder="Search projects..."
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
            <option value="proposed">Proposed</option>
            <option value="approved">Approved</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Spinner animation="border" variant="primary" className="mb-4" />
          <p className="text-gray-500 font-medium">Loading projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center animate-slide-up">
          <div className="inline-flex p-6 rounded-full bg-gray-50 text-gray-400 mb-6">
            <FaProjectDiagram className="text-5xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Projects Found</h2>
          <p className="text-gray-500 max-w-md mx-auto mb-8">
            There are no projects matching your current filters. {user?.role === 'student' ? 'Try adjusting your search or create a new project.' : 'Try adjusting your search.'}
          </p>
          {user?.role === 'student' && (
            <Link to="/projects/new" className="btn-premium inline-flex items-center gap-2">
              <FaPlus /> Create Your First Project
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
          {projects.map((project) => (
            <Link
              key={project.project_id}
              to={`/projects/${project.project_id}`}
              className="glass rounded-3xl overflow-hidden hover:shadow-2xl transition-all border border-white/20 hover:border-primary-500/30 group"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xl">
                    {project.title.charAt(0)}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(project.status)}`}>
                    {project.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors leading-tight">
                  {project.title}
                </h3>
                <p className="text-gray-500 text-sm line-clamp-2 mb-6">
                  {project.description || 'No description provided.'}
                </p>

                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <FaUser className="text-primary-500" />
                    <span className="font-medium">Student:</span> {project.student?.full_name || 'N/A'}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <FaCalendarAlt className="text-primary-500" />
                    <span className="font-medium">Started:</span> {new Date(project.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-gray-50/50 flex items-center justify-between">
                <span className="text-xs font-bold text-primary-600 flex items-center gap-1">
                  View Details <FaArrowRight className="text-[10px]" />
                </span>
                <div className="flex -space-x-2">
                  <div className="h-6 w-6 rounded-full bg-gray-200 border-2 border-white"></div>
                  <div className="h-6 w-6 rounded-full bg-primary-500 border-2 border-white flex items-center justify-center text-[8px] text-white font-bold">+</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
