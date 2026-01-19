from .database import db
from datetime import datetime

class Notification(db.Model):
    __tablename__ = 'notifications'
    
    notification_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    notification_type = db.Column(db.String(50))  # e.g., 'info', 'warning', 'success', 'error'
    related_entity_type = db.Column(db.String(50))  # e.g., 'project', 'task', 'message'
    related_entity_id = db.Column(db.Integer)  # ID of the related entity
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    user_ref = db.relationship(
        'User',
        foreign_keys=[user_id],
        back_populates='notifications'
    )
    
    def to_dict(self):
        return {
            'id': self.notification_id,
            'user_id': self.user_id,
            'title': self.title,
            'message': self.message,
            'is_read': self.is_read,
            'type': self.notification_type,
            'related_entity_type': self.related_entity_type,
            'related_entity_id': self.related_entity_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'user_username': self.user_ref.username if self.user_ref else None
        }
