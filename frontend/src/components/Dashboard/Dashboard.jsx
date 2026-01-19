import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { projectsService } from '../../services/projects';
import { tasksService } from '../../services/tasks';
import {
  FaProjectDiagram,
  FaTasks,
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaPlus,
  FaChartLine,
  FaArrowRight,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [projectsRes, tasksRes] = await Promise.all([
        projectsService.getProjects({ page: 1, per_page: 5 }),
        tasksService.getTasks({ page: 1, per_page: 10, status: 'todo' })
      ]);

      const projects = projectsRes.projects || [];
      const tasks = tasksRes.tasks || [];

      setStats({
        totalProjects: projectsRes.total || 0,
        activeProjects: projects.filter(p => p.status === 'in_progress').length,
        completedProjects: projects.filter(p => p.status === 'completed').length,
        totalTasks: tasksRes.total || 0,
        completedTasks: tasks.filter(t => t.status === 'completed').length,
        pendingTasks: tasks.filter(t => t.status === 'todo').length,
        overdueTasks: tasks.filter(t => {
          if (!t.due_date) return false;
          return new Date(t.due_date) < new Date() && t.status !== 'completed';
        }).length,
      });

      setRecentProjects(projects.slice(0, 3));
      setUpcomingTasks(tasks.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, color, detail }) => (
    <div className="glass p-6 rounded-3xl animate-fade-in">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 mt-1">{value}</h3>
        </div>
        <div className={`p-3 rounded-2xl bg-${color}-50 text-${color}-600`}>
          <Icon className="text-xl" />
        </div>
      </div>
      {detail && <div className="mt-2">{detail}</div>}
    </div>
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name || user?.fullName}!</h1>
          <p className="text-gray-500 mt-1">Here's an overview of your projects and tasks.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/projects/new" className="btn-premium py-2 px-5 flex items-center gap-2">
            <FaPlus /> New Project
          </Link>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Projects"
          value={stats.totalProjects}
          icon={FaProjectDiagram}
          color="blue"
          detail={
            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
              <div
                className="bg-blue-600 h-1.5 rounded-full"
                style={{ width: `${(stats.activeProjects / (stats.totalProjects || 1)) * 100}%` }}
              />
            </div>
          }
        />
        <StatCard
          title="Tasks Done"
          value={`${stats.completedTasks}/${stats.totalTasks}`}
          icon={FaTasks}
          color="green"
        />
        <StatCard
          title="Overdue"
          value={stats.overdueTasks}
          icon={FaExclamationTriangle}
          color="red"
        />
        <StatCard
          title="Meetings"
          value="2"
          icon={FaCalendarAlt}
          color="purple"
          detail={<p className="text-xs text-purple-600 font-medium">Next: Tomorrow 2 PM</p>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Projects */}
        <div className="lg:col-span-2 glass rounded-3xl overflow-hidden animate-slide-up">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white/50">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <FaChartLine className="text-primary-600" /> Recent Projects
            </h2>
            <Link to="/projects" className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View All <FaArrowRight className="text-xs" />
            </Link>
          </div>
          <div className="p-6">
            {recentProjects.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex p-4 rounded-full bg-gray-50 text-gray-400 mb-4">
                  <FaProjectDiagram className="text-3xl" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">No Projects Yet</h3>
                <p className="text-gray-500 mb-6">Start by creating your first project</p>
                <Link to="/projects/new" className="btn-premium">Create Project</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentProjects.map((project) => (
                  <Link
                    key={project.project_id}
                    to={`/projects/${project.project_id}`}
                    className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/60 transition-all border border-transparent hover:border-white/40 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-lg">
                        {project.title.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{project.title}</h4>
                        <p className="text-sm text-gray-500">{project.domain} • {new Date(project.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${project.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                      {project.status.replace('_', ' ')}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="glass rounded-3xl overflow-hidden animate-slide-up animate-delay-100">
          <div className="p-6 border-b border-gray-100 bg-white/50">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <FaClock className="text-primary-600" /> Upcoming Tasks
            </h2>
          </div>
          <div className="p-6">
            {upcomingTasks.length === 0 ? (
              <p className="text-center py-8 text-gray-500">No upcoming tasks</p>
            ) : (
              <div className="space-y-4">
                {upcomingTasks.map((task) => (
                  <div key={task.task_id} className="p-4 rounded-2xl bg-white/40 border border-white/20">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-gray-900 text-sm">{task.title}</h4>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${task.priority === 'high' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                        {task.priority}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">Due: {new Date(task.due_date).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
            <Link to="/tasks" className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-all">
              View All Tasks
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;