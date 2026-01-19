from .database import db
from datetime import datetime

class Message(db.Model):
    __tablename__ = 'messages'
    
    message_id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    subject = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    sender_ref = db.relationship(
        'User', 
        foreign_keys=[sender_id],
        back_populates='sent_messages'
    )
    receiver_ref = db.relationship(
        'User', 
        foreign_keys=[receiver_id],
        back_populates='received_messages'
    )

    def to_dict(self):
        return {
            'id': self.message_id,
            'sender_id': self.sender_id,
            'receiver_id': self.receiver_id,
            'subject': self.subject,
            'content': self.content,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'sender': self.sender_ref.username if self.sender_ref else None,
            'receiver': self.receiver_ref.username if self.receiver_ref else None
        }
