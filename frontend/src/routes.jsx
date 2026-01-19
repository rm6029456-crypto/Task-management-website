import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/Layout/AppLayout';
import Home from './pages/Home';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import ProjectsPage from './components/Projects/ProjectsPage';
import ProjectForm from './components/Projects/ProjectForm';
import ProjectDetail from './components/Projects/ProjectDetail';
import TasksPage from './pages/TasksPage';
import TaskForm from './components/Tasks/TaskForm';
import Profile from './pages/Profile';
import ProtectedRoute from './components/Auth/ProtectedRoute';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'projects',
        element: (
          <ProtectedRoute>
            <ProjectsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'projects/new',
        element: (
          <ProtectedRoute>
            <ProjectForm />
          </ProtectedRoute>
        ),
      },
      {
        path: 'projects/:id/edit',
        element: (
          <ProtectedRoute>
            <ProjectForm />
          </ProtectedRoute>
        ),
      },
      {
        path: 'projects/:id',
        element: (
          <ProtectedRoute>
            <ProjectDetail />
          </ProtectedRoute>
        ),
      },
      {
        path: 'tasks',
        element: (
          <ProtectedRoute>
            <TasksPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'tasks/new',
        element: (
          <ProtectedRoute>
            <TaskForm />
          </ProtectedRoute>
        ),
      },
      {
        path: 'tasks/:id/edit',
        element: (
          <ProtectedRoute>
            <TaskForm />
          </ProtectedRoute>
        ),
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 animate-fade-in">
            <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
            <p className="text-xl text-gray-600 mb-8">The page you are looking for doesn't exist.</p>
            <a href="/" className="btn-premium">Return Home</a>
          </div>
        ),
      },
    ],
  },
]);

export default router;