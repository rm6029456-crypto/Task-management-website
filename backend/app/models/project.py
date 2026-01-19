from app.models.database import db
from datetime import datetime

class Project(db.Model):
    __tablename__ = 'projects'
    
    project_id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    student_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    supervisor_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    domain = db.Column(db.String(100))
    technology_stack = db.Column(db.Text)
    objectives = db.Column(db.Text)
    deliverables = db.Column(db.Text)
    status = db.Column(db.Enum('proposed', 'approved', 'in_progress', 
                               'completed', 'rejected'), 
                       default='proposed', nullable=False, index=True)
    approval_date = db.Column(db.Date)
    submission_date = db.Column(db.Date)
    grade = db.Column(db.Numeric(5, 2))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    # Project milestones
    milestones = db.relationship(
        'Milestone', 
        back_populates='project_ref',
        cascade='all, delete-orphan', 
        lazy='dynamic'
    )
    
    # Project meetings
    meetings = db.relationship(
        'Meeting', 
        back_populates='project_ref',
        cascade='all, delete-orphan', 
        lazy='dynamic'
    )
    
    # Project documents - using viewonly to prevent loading from the relationship
    _documents = db.relationship(
        'Document', 
        primaryjoin="and_(Document.project_id==Project.project_id)",
        viewonly=True,
        lazy='dynamic'
    )
    
    # Property to get documents with explicit column selection
    @property
    def documents(self):
        from sqlalchemy import text
        from app.models.database import db
        
        # Use raw SQL to avoid SQLAlchemy's column inference
        result = db.session.execute(
            text("""
                SELECT document_id, project_id, title, description, file_path, 
                       file_name, file_type, file_size, version, uploaded_by, 
                       uploaded_at, is_final
                FROM documents 
                WHERE project_id = :project_id
            """),
            {'project_id': self.project_id}
        )
        
        # Convert to list of dictionaries
        return [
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
            for d in result
        ]
    
    # Project grades
    grades = db.relationship(
        'Grade', 
        back_populates='project_ref',
        cascade='all, delete-orphan', 
        lazy='dynamic'
    )
    
    # Student who owns the project
    student_ref = db.relationship(
        'User', 
        foreign_keys=[student_id],
        back_populates='student_projects'
    )
    
    # Supervisor of the project
    supervisor_ref = db.relationship(
        'User', 
        foreign_keys=[supervisor_id],
        back_populates='supervised_projects'
    )
    
    def to_dict(self, detailed=False):
        """Convert project to dictionary"""
        data = {
            'project_id': self.project_id,
            'title': self.title,
            'description': self.description,
            'status': self.status,
            'domain': self.domain,
            'technology_stack': self.technology_stack,
            'objectives': self.objectives,
            'deliverables': self.deliverables,
            'approval_date': self.approval_date.isoformat() if self.approval_date else None,
            'submission_date': self.submission_date.isoformat() if self.submission_date else None,
            'grade': float(self.grade) if self.grade else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'student': self.student_ref.to_dict() if self.student_ref else None,
            'supervisor': self.supervisor_ref.to_dict() if self.supervisor_ref else None
        }
        
        if detailed:
            # Get milestones
            milestones = list(self.milestones)
            data['milestones'] = [m.to_dict() for m in milestones]
            
            # Get tasks via milestones
            all_tasks = []
            milestone_ids = [m.milestone_id for m in milestones]
            if milestone_ids:
                from app.models.task import Task
                tasks = Task.query.filter(Task.milestone_id.in_(milestone_ids)).all()
                all_tasks = [t.to_dict() for t in tasks]
            
            data['tasks'] = all_tasks
            data['documents'] = self.documents  # This now uses our custom property
            data['progress'] = self.calculate_progress()
        
        return data
    
    def calculate_progress(self):
        """Calculate project progress percentage"""
        total_milestones = self.milestones.count()
        if total_milestones == 0:
            return 0
        
        completed_milestones = self.milestones.filter_by(status='completed').count()
        completed_weightage = sum(m.weightage for m in self.milestones.filter_by(status='completed'))
        
        return round((completed_weightage / 100) * 100, 2)
    
    @classmethod
    def get_by_status(cls, status):
        """Get projects by status"""
        return cls.query.filter_by(status=status).all()
    
    @classmethod
    def get_by_student(cls, student_id):
        """Get projects by student"""
        return cls.query.filter_by(student_id=student_id).all()
    
    @classmethod
    def get_by_supervisor(cls, supervisor_id):
        """Get projects by supervisor"""
        return cls.query.filter_by(supervisor_id=supervisor_id).all()