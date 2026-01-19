from .database import db
from datetime import datetime

class Meeting(db.Model):
    __tablename__ = 'meetings'
    
    meeting_id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projects.project_id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    start_time = db.Column(db.DateTime, nullable=False)
    end_time = db.Column(db.DateTime, nullable=False)
    location = db.Column(db.String(200))
    meeting_link = db.Column(db.String(500))  # For virtual meetings
    created_by = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    project_ref = db.relationship(
        'Project',
        back_populates='meetings'
    )
    
    creator_ref = db.relationship(
        'User',
        foreign_keys=[created_by],
        back_populates='created_meetings'
    )
    
    # Many-to-many relationship with User (attendees)
    meeting_attendees_rel = db.relationship(
        'User',
        secondary='meeting_attendees',
        back_populates='meetings_attending'
    )
    
    def to_dict(self):
        return {
            'id': self.meeting_id,
            'project_id': self.project_id,
            'title': self.title,
            'description': self.description,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'end_time': self.end_time.isoformat() if self.end_time else None,
            'location': self.location,
            'meeting_link': self.meeting_link,
            'created_by': self.created_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'attendees': [{
                'id': user.user_id,
                'username': user.username,
                'email': user.email
            } for user in self.meeting_attendees_rel],
            'creator_username': self.creator_ref.username if self.creator_ref else None
        }

# Association table for many-to-many relationship between Meeting and User (attendees)
meeting_attendees = db.Table('meeting_attendees',
    db.Column('meeting_id', db.Integer, db.ForeignKey('meetings.meeting_id'), primary_key=True),
    db.Column('user_id', db.Integer, db.ForeignKey('users.user_id'), primary_key=True),
    db.Column('attendance_status', db.Enum('pending', 'attending', 'declined'), default='pending'),
    db.Column('created_at', db.DateTime, default=datetime.utcnow)
)
