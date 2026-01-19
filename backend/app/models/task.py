from datetime import datetime
from .database import db

class Task(db.Model):
    """Task model for project tasks."""
    __tablename__ = 'tasks'
    
    task_id = db.Column(db.Integer, primary_key=True)
    milestone_id = db.Column(db.Integer, db.ForeignKey('milestones.milestone_id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.Enum('todo', 'in_progress', 'review', 'completed'), default='todo')
    priority = db.Column(db.Enum('low', 'medium', 'high', 'urgent'), default='medium')
    due_date = db.Column(db.DateTime)
    estimated_hours = db.Column(db.Numeric(5, 2))
    actual_hours = db.Column(db.Numeric(5, 2))
    assigned_to = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    created_by = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    milestone_ref = db.relationship(
        'Milestone',
        foreign_keys=[milestone_id],
        backref=db.backref('tasks', lazy='dynamic')
    )
    
    assignee_ref = db.relationship(
        'User',
        foreign_keys=[assigned_to],
        back_populates='assigned_tasks'
    )
    
    creator_ref = db.relationship(
        'User',
        foreign_keys=[created_by],
        back_populates='authored_tasks'
    )
    
    def to_dict(self):
        """Convert task to dictionary."""
        return {
            'id': self.task_id,
            'milestone_id': self.milestone_id,
            'title': self.title,
            'description': self.description,
            'status': self.status,
            'priority': self.priority,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'estimated_hours': float(self.estimated_hours) if self.estimated_hours else None,
            'actual_hours': float(self.actual_hours) if self.actual_hours else None,
            'assigned_to': self.assigned_to,
            'assigned_to_username': self.assignee_ref.username if self.assignee_ref else None,
            'created_by': self.created_by,
            'created_by_username': self.creator_ref.username if self.creator_ref else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'milestone_title': self.milestone_ref.title if self.milestone_ref else None,
            'project_title': self.milestone_ref.project_ref.title if self.milestone_ref and self.milestone_ref.project_ref else None
        }