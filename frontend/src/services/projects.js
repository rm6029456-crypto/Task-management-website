import api from './api';

export const projectsService = {
    // Get all projects
    async getProjects(params) {
        try {
            const response = await api.get('/projects', { params });
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Get project by ID
    async getProject(id) {
        try {
            const response = await api.get(`/projects/${id}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Create new project
    async createProject(projectData) {
        try {
            const response = await api.post('/projects', projectData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Update project
    async updateProject(id, projectData) {
        try {
            const response = await api.put(`/projects/${id}`, projectData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Delete project
    async deleteProject(id) {
        try {
            const response = await api.delete(`/projects/${id}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Get project milestones
    async getMilestones(id) {
        try {
            const response = await api.get(`/projects/${id}/milestones`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    }
};
