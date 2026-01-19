from .database import db
from datetime import datetime

class Milestone(db.Model):
    __tablename__ = 'milestones'
    
    milestone_id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projects.project_id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    due_date = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.Enum('not_started', 'in_progress', 'completed'), default='not_started')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    project_ref = db.relationship(
        'Project',
        back_populates='milestones'
    )
    
    def to_dict(self):
        return {
            'id': self.milestone_id,
            'project_id': self.project_id,
            'title': self.title,
            'description': self.description,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'project_title': self.project_ref.title if self.project_ref else None
        }
