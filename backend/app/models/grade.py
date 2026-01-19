from datetime import datetime
from .database import db

class Grade(db.Model):
    """Grade model for project evaluations."""
    __tablename__ = 'grades'
    
    grade_id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projects.project_id'), nullable=False)
    evaluator_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    score = db.Column(db.Numeric(5, 2), nullable=False)
    feedback = db.Column(db.Text)
    criteria = db.Column(db.JSON)  # Store evaluation criteria and scores
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    evaluator_ref = db.relationship(
        'User',
        foreign_keys=[evaluator_id],
        back_populates='given_grades'
    )
    
    project_ref = db.relationship(
        'Project',
        foreign_keys=[project_id],
        back_populates='grades'
    )
    
    def to_dict(self):
        """Convert grade to dictionary."""
        return {
            'id': self.grade_id,
            'project_id': self.project_id,
            'evaluator_id': self.evaluator_id,
            'evaluator_name': self.evaluator_ref.full_name if self.evaluator_ref else None,
            'score': float(self.score) if self.score is not None else None,
            'feedback': self.feedback,
            'criteria': self.criteria,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
