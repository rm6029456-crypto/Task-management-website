USE fyp_management;

-- Insert Admin User
INSERT INTO users (username, email, password_hash, full_name, role, department) VALUES
('admin', 'admin@university.edu', '$2b$12$YourHashedPasswordHere', 'System Administrator', 'admin', 'Computer Science');

-- Insert Supervisors
INSERT INTO users (username, email, password_hash, full_name, role, department) VALUES
('dr_smith', 'smith@university.edu', '$2b$12$HashedPass1', 'Dr. John Smith', 'supervisor', 'Computer Science'),
('dr_jones', 'jones@university.edu', '$2b$12$HashedPass2', 'Dr. Sarah Jones', 'supervisor', 'Software Engineering');

-- Insert Students
INSERT INTO users (username, email, password_hash, full_name, role, department) VALUES
('alice2023', 'alice@student.edu', '$2b$12$HashedPass3', 'Alice Johnson', 'student', 'Computer Science'),
('bob2023', 'bob@student.edu', '$2b$12$HashedPass4', 'Bob Williams', 'student', 'Software Engineering'),
('charlie2023', 'charlie@student.edu', '$2b$12$HashedPass5', 'Charlie Brown', 'student', 'Computer Science');

-- Insert Sample Projects
INSERT INTO projects (title, description, student_id, supervisor_id, domain, technology_stack, objectives, status) VALUES
('AI-Based Learning System', 'An intelligent system for personalized learning', 3, 2, 'Artificial Intelligence', 'Python, TensorFlow, React, MySQL', '1. Develop recommendation engine\n2. Create user interface\n3. Implement ML algorithms', 'approved'),
('E-Commerce Platform', 'A full-featured online shopping platform', 4, 3, 'Web Development', 'React, Node.js, MongoDB, AWS', '1. User authentication\n2. Product management\n3. Payment integration', 'in_progress'),
('IoT Home Automation', 'Smart home system using IoT devices', 5, 2, 'Internet of Things', 'Arduino, Raspberry Pi, Python, MQTT', '1. Device connectivity\n2. Mobile app development\n3. Security implementation', 'proposed');

-- Insert Milestones for Project 1
INSERT INTO milestones (project_id, title, description, due_date, status, weightage) VALUES
(1, 'Requirements Analysis', 'Gather and document project requirements', '2024-01-15', 'completed', 10),
(1, 'System Design', 'Design system architecture and database', '2024-02-15', 'completed', 15),
(1, 'Core Development', 'Develop main system components', '2024-03-30', 'in_progress', 40),
(1, 'Testing Phase', 'System testing and bug fixing', '2024-04-30', 'pending', 20),
(1, 'Final Deployment', 'Deploy and launch the system', '2024-05-30', 'pending', 15);

-- Insert Tasks for Milestone 3
INSERT INTO tasks (milestone_id, title, description, assigned_to, priority, status, due_date) VALUES
(3, 'Backend API Development', 'Develop RESTful APIs for the system', 3, 'high', 'in_progress', '2024-03-20'),
(3, 'Frontend Components', 'Create React components for UI', 3, 'medium', 'todo', '2024-03-25'),
(3, 'Database Integration', 'Connect frontend with backend', 3, 'high', 'todo', '2024-03-28');

-- Insert Sample Meeting
INSERT INTO meetings (project_id, title, description, meeting_date, duration_minutes, mode, agenda) VALUES
(1, 'Weekly Progress Review', 'Discuss project progress and next steps', '2024-03-10 14:00:00', 60, 'online', '1. Review completed tasks\n2. Discuss blockers\n3. Plan next week work');