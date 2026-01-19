from .database import db, bcrypt
from sqlalchemy import event
from datetime import datetime

class User(db.Model):
    __tablename__ = 'users'
    
    user_id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False, index=True)
    email = db.Column(db.String(100), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.Enum('student', 'supervisor', 'coordinator', 'admin'), 
                     default='student', nullable=False)
    department = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    profile_image = db.Column(db.String(255))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    # Projects where user is a student
    student_projects = db.relationship(
        'Project', 
        foreign_keys='Project.student_id',
        back_populates='student_ref',
        lazy='dynamic'
    )
    
    # Projects where user is a supervisor
    supervised_projects = db.relationship(
        'Project', 
        foreign_keys='Project.supervisor_id',
        back_populates='supervisor_ref',
        lazy='dynamic'
    )
    
    # Tasks authored (created) by the user
    authored_tasks = db.relationship(
        'Task', 
        foreign_keys='Task.created_by',
        back_populates='creator_ref',
        lazy='dynamic'
    )
    
    # Documents uploaded by the user
    uploaded_documents = db.relationship(
        'Document',
        foreign_keys='Document.uploaded_by',
        back_populates='uploaded_by_ref',
        lazy='dynamic'
    )
    
    # Tasks assigned to the user
    assigned_tasks = db.relationship(
        'Task', 
        foreign_keys='Task.assigned_to',
        back_populates='assignee_ref',
        lazy='dynamic'
    )
    
    # Messages sent by the user
    sent_messages = db.relationship(
        'Message', 
        foreign_keys='Message.sender_id',
        back_populates='sender_ref',
        lazy='dynamic'
    )
    
    # Messages received by the user
    received_messages = db.relationship(
        'Message', 
        foreign_keys='Message.receiver_id',
        back_populates='receiver_ref',
        lazy='dynamic'
    )
    
    # User's notifications
    notifications = db.relationship(
        'Notification', 
        foreign_keys='Notification.user_id',
        back_populates='user_ref',
        lazy='dynamic'
    )
    
    # Meetings created by the user
    created_meetings = db.relationship(
        'Meeting',
        foreign_keys='Meeting.created_by',
        back_populates='creator_ref',
        lazy='dynamic'
    )
    
    # Meetings the user is attending
    meetings_attending = db.relationship(
        'Meeting',
        secondary='meeting_attendees',
        back_populates='meeting_attendees_rel'
    )
    
    
    # Grades given by the user
    given_grades = db.relationship(
        'Grade',
        foreign_keys='Grade.evaluator_id',
        back_populates='evaluator_ref',
        lazy='dynamic'
    )
    
    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')
    
    def check_password(self, password):
        """Check if password matches hash"""
        return bcrypt.check_password_hash(self.password_hash, password)
    
    def to_dict(self, include_sensitive=False):
        """Convert user object to dictionary"""
        data = {
            'user_id': self.user_id,
            'username': self.username,
            'email': self.email,
            'full_name': self.full_name,
            'role': self.role,
            'department': self.department,
            'phone': self.phone,
            'profile_image': self.profile_image,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        if include_sensitive:
            data['password_hash'] = self.password_hash
        
        return data
    
    @classmethod
    def get_by_email(cls, email):
        """Get user by email"""
        return cls.query.filter_by(email=email).first()
    
    @classmethod
    def get_by_username(cls, username):
        """Get user by username"""
        return cls.query.filter_by(username=username).first()
    
    @classmethod
    def get_by_id(cls, user_id):
        """Get user by ID"""
        return cls.query.get(user_id)

@event.listens_for(User, 'before_insert')
def set_timestamps(mapper, connection, target):
    """Set timestamps before insert"""
    now = datetime.utcnow()
    if not target.created_at:
        target.created_at = now
    if not target.updated_at:
        target.updated_at = now

@event.listens_for(User, 'before_update')
def update_timestamp(mapper, connection, target):
    """Update timestamp before update"""
    target.updated_at = datetime.utcnow()