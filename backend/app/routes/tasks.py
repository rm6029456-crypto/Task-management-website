from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.database import db
from app.models.task import Task
from app.models.user import User
from app.models.project import Project
from app.models.milestone import Milestone
from datetime import datetime

tasks_bp = Blueprint('tasks', __name__)

@tasks_bp.route('/', methods=['GET'])
@jwt_required()
def get_tasks():
    """Get tasks for current user"""
    try:
        user_id_str = get_jwt_identity()
        user_id = int(user_id_str)
        user = User.get_by_id(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        status = request.args.get('status')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 20))
        
        # Build query based on user role
        if user.role == 'student':
            # Tasks assigned to student or related to their project
            query = Task.query.filter((Task.assigned_to == user_id) | (Task.created_by == user_id))
        elif user.role == 'supervisor':
            # Tasks associated with projects they supervise
            query = Task.query.join(Milestone).join(Project).filter(Project.supervisor_id == user_id)
        else: # coordinator/admin
            query = Task.query
            
        if status:
            query = query.filter_by(status=status)
            
        tasks = query.order_by(Task.updated_at.desc()) \
                    .paginate(page=page, per_page=per_page, error_out=False)
                    
        return jsonify({
            'tasks': [t.to_dict() for t in tasks.items],
            'total': tasks.total,
            'page': tasks.page,
            'per_page': tasks.per_page,
            'pages': tasks.pages
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tasks_bp.route('/', methods=['POST'])
@jwt_required()
def create_task():
    """Create a new task"""
    try:
        user_id = int(get_jwt_identity())
        user = User.get_by_id(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['milestone_id', 'title']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'{field} is required'}), 400
        
        # Verify milestone exists
        milestone = Milestone.query.get(data['milestone_id'])
        if not milestone:
            return jsonify({'error': 'Milestone not found'}), 404
        
        # Create task
        task = Task(
            milestone_id=data['milestone_id'],
            title=data['title'],
            description=data.get('description', ''),
            assigned_to=data.get('assigned_to'),
            priority=data.get('priority', 'medium'),
            status=data.get('status', 'todo'),
            due_date=datetime.fromisoformat(data['due_date']) if data.get('due_date') else None,
            estimated_hours=data.get('estimated_hours'),
            created_by=user_id
        )
        
        db.session.add(task)
        db.session.commit()
        
        return jsonify({
            'message': 'Task created successfully',
            'task': task.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@tasks_bp.route('/<int:task_id>', methods=['GET'])
@jwt_required()
def get_task(task_id):
    """Get task by ID"""
    try:
        task = Task.query.get_or_404(task_id)
        return jsonify({
            'task': task.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tasks_bp.route('/<int:task_id>', methods=['PUT'])
@jwt_required()
def update_task(task_id):
    """Update task"""
    try:
        user_id = int(get_jwt_identity())
        task = Task.query.get_or_404(task_id)
        
        data = request.get_json()
        
        # Update allowed fields
        allowed_fields = ['title', 'description', 'assigned_to', 'priority', 'status', 'due_date', 'estimated_hours', 'actual_hours']
        for field in allowed_fields:
            if field in data:
                if field == 'due_date' and data[field]:
                    setattr(task, field, datetime.fromisoformat(data[field]))
                elif field == 'status' and data[field] == 'completed' and not task.completed_at:
                    setattr(task, field, data[field])
                    task.completed_at = datetime.utcnow()
                else:
                    setattr(task, field, data[field])
        
        task.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Task updated successfully',
            'task': task.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@tasks_bp.route('/<int:task_id>', methods=['DELETE'])
@jwt_required()
def delete_task(task_id):
    """Delete task"""
    try:
        user_id = int(get_jwt_identity())
        user = User.get_by_id(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        task = Task.query.get_or_404(task_id)
        
        # Only creator or admin/coordinator can delete
        if user.role not in ['admin', 'coordinator'] and task.created_by != user_id:
            return jsonify({'error': 'Access denied'}), 403
        
        db.session.delete(task)
        db.session.commit()
        
        return jsonify({
            'message': 'Task deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
