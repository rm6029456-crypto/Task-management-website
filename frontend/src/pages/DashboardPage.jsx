import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Container, ProgressBar } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { projectsService } from '../services/projects';
import { tasksService } from '../services/tasks';
import {
  FaProjectDiagram,
  FaTasks,
  FaCalendarAlt,
  FaUsers,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaPlus,
  FaChartLine,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/Layout/LoadingSpinner';

const DashboardPage = () => {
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
      
      // Fetch projects
      const projectsRes = await projectsService.getProjects({
        page: 1,
        per_page: 5,
      });

      // Fetch tasks
      const tasksRes = await tasksService.getTasks({
        page: 1,
        per_page: 10,
        status: 'todo',
      });

      const projects = projectsRes.data?.projects || [];
      const tasks = tasksRes.data?.tasks || [];

      // Calculate statistics
      const activeProjects = projects.filter(p => p.status === 'in_progress').length;
      const completedProjects = projects.filter(p => p.status === 'completed').length;
      const completedTasks = tasks.filter(t => t.status === 'completed').length;
      const pendingTasks = tasks.filter(t => t.status === 'todo').length;
      const overdueTasks = tasks.filter(t => {
        if (!t.due_date) return false;
        const dueDate = new Date(t.due_date);
        const today = new Date();
        return dueDate < today && t.status !== 'completed';
      }).length;

      setStats({
        totalProjects: projects.length,
        activeProjects,
        completedProjects,
        totalTasks: tasks.length,
        completedTasks,
        pendingTasks,
        overdueTasks,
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
    return <LoadingSpinner />;
  }

  return (
    <Container fluid>
      {/* Welcome Section */}
      <div className="mb-4">
        <h1 className="h2 mb-2">Welcome back, {user?.full_name}!</h1>
        <p className="text-muted">
          Here's what's happening with your projects today.
        </p>
      </div>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col xl={3} lg={6} md={6} sm={12} className="mb-3">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-uppercase text-muted mb-1">Total Projects</h6>
                  <h2 className="mb-0">{stats.totalProjects}</h2>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
                  <FaProjectDiagram size={24} className="text-primary" />
                </div>
              </div>
              <div className="mt-3">
                <ProgressBar now={(stats.activeProjects / stats.totalProjects) * 100} />
                <small className="text-muted">
                  {stats.activeProjects} active, {stats.completedProjects} completed
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} lg={6} md={6} sm={12} className="mb-3">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-uppercase text-muted mb-1">Tasks</h6>
                  <h2 className="mb-0">{stats.totalTasks}</h2>
                </div>
                <div className="bg-success bg-opacity-10 p-3 rounded-circle">
                  <FaTasks size={24} className="text-success" />
                </div>
              </div>
              <div className="mt-3">
                <div className="d-flex justify-content-between small">
                  <span className="text-success">
                    <FaCheckCircle className="me-1" />
                    {stats.completedTasks} done
                  </span>
                  <span className="text-warning">
                    <FaClock className="me-1" />
                    {stats.pendingTasks} pending
                  </span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} lg={6} md={6} sm={12} className="mb-3">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-uppercase text-muted mb-1">Overdue Tasks</h6>
                  <h2 className="mb-0">{stats.overdueTasks}</h2>
                </div>
                <div className="bg-danger bg-opacity-10 p-3 rounded-circle">
                  <FaExclamationTriangle size={24} className="text-danger" />
                </div>
              </div>
              <div className="mt-3">
                <small className="text-danger">
                  Need immediate attention
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} lg={6} md={6} sm={12} className="mb-3">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-uppercase text-muted mb-1">Meetings</h6>
                  <h2 className="mb-0">2</h2>
                </div>
                <div className="bg-info bg-opacity-10 p-3 rounded-circle">
                  <FaCalendarAlt size={24} className="text-info" />
                </div>
              </div>
              <div className="mt-3">
                <small className="text-muted">
                  Next meeting: Tomorrow 2 PM
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Recent Projects */}
        <Col lg={8} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-0 d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <FaChartLine className="me-2" />
                Recent Projects
              </h5>
              <Link to="/projects">
                <Button variant="outline-primary" size="sm">
                  View All
                </Button>
              </Link>
            </Card.Header>
            <Card.Body>
              {recentProjects.length === 0 ? (
                <div className="text-center py-5">
                  <FaProjectDiagram size={48} className="text-muted mb-3" />
                  <h5>No Projects Yet</h5>
                  <p className="text-muted">Start by creating your first project</p>
                  <Link to="/projects/new">
                    <Button variant="primary">
                      <FaPlus className="me-2" />
                      Create Project
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {recentProjects.map((project) => (
                    <div
                      key={project.project_id}
                      className="list-group-item list-group-item-action border-0 px-0 py-3"
                    >
                      <div className="d-flex w-100 justify-content-between align-items-center">
                        <div>
                          <h6 className="mb-1">
                            <Link 
                              to={`/projects/${project.project_id}`}
                              className="text-decoration-none"
                            >
                              {project.title}
                            </Link>
                          </h6>
                          <p className="mb-1 text-muted small">
                            {project.description?.substring(0, 100)}...
                          </p>
                          <small className="text-muted">
                            Domain: {project.domain} • Created: {new Date(project.created_at).toLocaleDateString()}
                          </small>
                        </div>
                        <div>
                          <span className={`badge bg-${getStatusColor(project.status)}`}>
                            {project.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Upcoming Tasks */}
        <Col lg={4} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-0">
              <h5 className="mb-0">
                <FaClock className="me-2" />
                Upcoming Tasks
              </h5>
            </Card.Header>
            <Card.Body>
              {upcomingTasks.length === 0 ? (
                <div className="text-center py-4">
                  <FaTasks size={32} className="text-muted mb-2" />
                  <p className="text-muted mb-0">No upcoming tasks</p>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {upcomingTasks.map((task) => (
                    <div
                      key={task.task_id}
                      className="list-group-item border-0 px-0 py-2"
                    >
                      <div className="d-flex align-items-center">
                        <div className="flex-grow-1">
                          <h6 className="mb-0 small">{task.title}</h6>
                          <small className="text-muted">
                            Due: {new Date(task.due_date).toLocaleDateString()}
                          </small>
                        </div>
                        <span className={`badge bg-${getPriorityColor(task.priority)} ms-2`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-3">
                <Link to="/tasks" className="btn btn-outline-primary w-100">
                  View All Tasks
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h5 className="mb-3">Quick Actions</h5>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/projects/new">
                  <Button variant="primary" className="me-2 mb-2">
                    <FaPlus className="me-2" />
                    New Project
                  </Button>
                </Link>
                <Link to="/tasks/new">
                  <Button variant="outline-primary" className="me-2 mb-2">
                    <FaTasks className="me-2" />
                    Add Task
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button variant="outline-secondary" className="me-2 mb-2">
                    <FaUsers className="me-2" />
                    Update Profile
                  </Button>
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'completed': return 'success';
    case 'in_progress': return 'primary';
    case 'approved': return 'info';
    case 'proposed': return 'warning';
    case 'rejected': return 'danger';
    default: return 'secondary';
  }
};

const getPriorityColor = (priority) => {
  switch (priority?.toLowerCase()) {
    case 'urgent': return 'danger';
    case 'high': return 'warning';
    case 'medium': return 'info';
    case 'low': return 'secondary';
    default: return 'secondary';
  }
};

export default DashboardPage;