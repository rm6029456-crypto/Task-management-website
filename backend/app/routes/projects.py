from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.database import db
from app.models.project import Project
from app.models.user import User
from app.models.milestone import Milestone
from app.models.task import Task
from app.models.document import Document
from datetime import datetime

projects_bp = Blueprint('projects', __name__)

@projects_bp.route('/', methods=['GET'])
@jwt_required()
def get_projects():
    """Get all projects for current user"""
    try:
        user_id = get_jwt_identity()
        user = User.get_by_id(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get query parameters
        status = request.args.get('status')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 20))
        search = request.args.get('search')
        
        # Build query based on user role
        if user.role == 'student':
            query = Project.query.filter_by(student_id=user_id)
        elif user.role == 'supervisor':
            query = Project.query.filter_by(supervisor_id=user_id)
        else:  # admin or coordinator
            query = Project.query
        
        # Apply filters
        if status:
            query = query.filter_by(status=status)
        
        if search:
            query = query.filter(
                (Project.title.ilike(f'%{search}%')) |
                (Project.description.ilike(f'%{search}%')) |
                (Project.domain.ilike(f'%{search}%'))
            )
        
        # Pagination
        projects = query.order_by(Project.updated_at.desc()) \
                       .paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'projects': [p.to_dict(detailed=False) for p in projects.items],
            'total': projects.total,
            'page': projects.page,
            'per_page': projects.per_page,
            'pages': projects.pages
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/', methods=['POST'])
@jwt_required()
def create_project():
    """Create a new project"""
    try:
        user_id = get_jwt_identity()
        user = User.get_by_id(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Only students can create projects
        if user.role != 'student':
            return jsonify({'error': 'Only students can create projects'}), 403
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['title', 'description', 'domain']
        for field in required_fields:
            if field not in data or not data[field].strip():
                return jsonify({'error': f'{field} is required'}), 400
        
        # Create project
        project = Project(
            title=data['title'].strip(),
            description=data['description'].strip(),
            student_id=user_id,
            supervisor_id=data.get('supervisor_id'),
            domain=data['domain'].strip(),
            technology_stack=data.get('technology_stack', ''),
            objectives=data.get('objectives', ''),
            deliverables=data.get('deliverables', ''),
            status='proposed'
        )
        
        db.session.add(project)
        db.session.commit()
        
        return jsonify({
            'message': 'Project created successfully',
            'project': project.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/<int:project_id>', methods=['GET'])
@jwt_required()
def get_project(project_id):
    """Get project details"""
    try:
        user_id = get_jwt_identity()
        
        # Query project with explicit column loading
        project = db.session.query(Project).options(
            db.load_only(
                Project.project_id, Project.title, Project.description, 
                Project.student_id, Project.supervisor_id, Project.domain,
                Project.technology_stack, Project.objectives, Project.deliverables,
                Project.status, Project.approval_date, Project.submission_date,
                Project.grade, Project.created_at, Project.updated_at
            )
        ).get_or_404(project_id)
        
        # Check permissions
        if not has_project_access(user_id, project):
            return jsonify({'error': 'Access denied'}), 403
        
        # Get project data without loading documents to avoid the error
        project_data = project.to_dict(detailed=False)
        
        # If detailed view is requested, manually load related data
        if request.args.get('detailed') == 'true':
            from app.models.milestone import Milestone
            from app.models.task import Task
            
            # Get milestones
            milestones = db.session.query(Milestone).filter(
                Milestone.project_id == project_id
            ).all()
            
            # Get tasks through milestones
            milestone_ids = [m.milestone_id for m in milestones]
            tasks = []
            if milestone_ids:
                tasks = db.session.query(Task).filter(
                    Task.milestone_id.in_(milestone_ids)
                ).all()
            
            # Get documents with explicit column selection
            documents = db.session.execute(
                """
                SELECT document_id, project_id, title, description, file_path, 
                       file_name, file_type, file_size, version, uploaded_by, 
                       uploaded_at, is_final
                FROM documents 
                WHERE project_id = :project_id
                """,
                {'project_id': project_id}
            ).fetchall()
            
            # Convert documents to dict
            documents_list = [
                {
                    'id': d.document_id,
                    'project_id': d.project_id,
                    'title': d.title,
                    'description': d.description,
                    'file_path': d.file_path,
                    'file_name': d.file_name,
                    'file_type': d.file_type,
                    'file_size': d.file_size,
                    'version': d.version,
                    'uploaded_by': d.uploaded_by,
                    'uploaded_at': d.uploaded_at.isoformat() if d.uploaded_at else None,
                    'is_final': bool(d.is_final),
                    'file_url': f"/api/documents/{d.document_id}/download"
                }
                for d in documents
            ]
            
            project_data.update({
                'milestones': [m.to_dict() for m in milestones],
                'tasks': [t.to_dict() for t in tasks],
                'documents': documents_list,
                'progress': project.calculate_progress()
            })
        
        return jsonify({
            'project': project_data
        }), 200
        
    except Exception as e:
        import traceback
        return jsonify({
            'error': str(e),
            'traceback': traceback.format_exc()
        }), 500

@projects_bp.route('/<int:project_id>', methods=['PUT'])
@jwt_required()
def update_project(project_id):
    """Update project details"""
    try:
        user_id = get_jwt_identity()
        project = Project.query.get_or_404(project_id)
        
        # Check permissions - only student or supervisor can update
        if user_id != project.student_id and user_id != project.supervisor_id:
            return jsonify({'error': 'Access denied'}), 403
        
        data = request.get_json()
        
        # Update allowed fields based on user role
        if user_id == project.student_id:
            # Students can update these fields
            allowed_fields = ['description', 'technology_stack', 'objectives', 'deliverables']
        else:
            # Supervisors can update these fields
            allowed_fields = ['supervisor_id', 'status', 'approval_date', 'grade']
        
        for field in allowed_fields:
            if field in data:
                setattr(project, field, data[field])
        
        db.session.commit()
        
        return jsonify({
            'message': 'Project updated successfully',
            'project': project.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/<int:project_id>/milestones', methods=['GET'])
@jwt_required()
def get_project_milestones(project_id):
    """Get milestones for a project"""
    try:
        user_id = get_jwt_identity()
        project = Project.query.get_or_404(project_id)
        
        if not has_project_access(user_id, project):
            return jsonify({'error': 'Access denied'}), 403
        
        milestones = project.milestones.order_by(Milestone.due_date).all()
        
        return jsonify({
            'milestones': [m.to_dict() for m in milestones]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/<int:project_id>/progress', methods=['GET'])
@jwt_required()
def get_project_progress(project_id):
    """Get project progress analytics"""
    try:
        user_id = get_jwt_identity()
        project = Project.query.get_or_404(project_id)
        
        if not has_project_access(user_id, project):
            return jsonify({'error': 'Access denied'}), 403
        
        # Calculate progress metrics
        total_milestones = project.milestones.count()
        completed_milestones = project.milestones.filter_by(status='completed').count()
        in_progress_milestones = project.milestones.filter_by(status='in_progress').count()
        pending_milestones = project.milestones.filter_by(status='pending').count()
        
        total_tasks = Task.query.join(Milestone).filter(Milestone.project_id == project_id).count()
        completed_tasks = Task.query.join(Milestone).filter(
            Milestone.project_id == project_id,
            Task.status == 'completed'
        ).count()
        
        # Calculate overall progress
        overall_progress = project.calculate_progress()
        
        # Get upcoming deadlines
        upcoming_milestones = project.milestones.filter(
            Milestone.due_date >= datetime.utcnow().date(),
            Milestone.status != 'completed'
        ).order_by(Milestone.due_date).limit(5).all()
        
        return jsonify({
            'progress': {
                'overall': overall_progress,
                'milestones': {
                    'total': total_milestones,
                    'completed': completed_milestones,
                    'in_progress': in_progress_milestones,
                    'pending': pending_milestones
                },
                'tasks': {
                    'total': total_tasks,
                    'completed': completed_tasks
                }
            },
            'upcoming_milestones': [m.to_dict() for m in upcoming_milestones]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def has_project_access(user_id, project):
    """Check if user has access to project"""
    try:
        # Ensure user_id is an integer
        if isinstance(user_id, str):
            user_id = int(user_id)
            
        user = User.get_by_id(user_id)
        
        if not user:
            return False
        
        # Admin and coordinator can access all projects
        if user.role in ['admin', 'coordinator']:
            return True
        
        # Student can access their own projects
        if user.role == 'student' and project.student_id == user_id:
            return True
        
        # Supervisor can access projects they supervise
        if user.role == 'supervisor' and project.supervisor_id and project.supervisor_id == user_id:
            return True
        
        return False
    except (ValueError, TypeError) as e:
        print(f"Error in has_project_access: {e}")
        return False