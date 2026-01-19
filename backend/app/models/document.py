from .database import db, Base
from datetime import datetime
import os

class Document(db.Model):
    __tablename__ = 'documents'
    __table_args__ = {'extend_existing': True}
    
    document_id = db.Column('document_id', db.Integer, primary_key=True)
    project_id = db.Column('project_id', db.Integer, db.ForeignKey('projects.project_id'), nullable=False)
    title = db.Column('title', db.String(200), nullable=False)
    description = db.Column('description', db.Text)
    file_path = db.Column('file_path', db.String(500), nullable=False)
    file_name = db.Column('file_name', db.String(255), nullable=False)
    file_type = db.Column('file_type', db.String(50))
    file_size = db.Column('file_size', db.BigInteger)
    version = db.Column('version', db.String(20), default='1.0')
    uploaded_by = db.Column('uploaded_by', db.Integer, db.ForeignKey('users.user_id'))
    uploaded_at = db.Column('uploaded_at', db.DateTime, default=datetime.utcnow)
    is_final = db.Column('is_final', db.Boolean, default=False, server_default='0')
    
    # Relationships
    project_ref = db.relationship(
        'Project',
        foreign_keys=[project_id]
    )
    
    uploaded_by_ref = db.relationship(
        'User',
        foreign_keys=[uploaded_by]
    )
    
    def to_dict(self):
        return {
            'id': self.document_id,
            'project_id': self.project_id,
            'title': self.title,
            'description': self.description,
            'file_name': self.file_name,
            'file_type': self.file_type,
            'file_size': self.file_size,
            'version': self.version,
            'uploaded_by': self.uploaded_by,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'is_final': self.is_final,
            'file_url': f"/api/documents/{self.document_id}/download"
        }
        
    def get_file_extension(self):
        """Get the file extension from the file name."""
        return os.path.splitext(self.file_name)[1].lower() if self.file_name else ''
    
    def is_image(self):
        """Check if the document is an image."""
        return self.get_file_extension() in ['.jpg', '.jpeg', '.png', '.gif', '.bmp']
    
    def is_pdf(self):
        """Check if the document is a PDF."""
        return self.get_file_extension() == '.pdf'
    
    def is_document(self):
        """Check if the document is a text document."""
        return self.get_file_extension() in ['.txt', '.doc', '.docx', '.odt']
    
    def is_spreadsheet(self):
        """Check if the document is a spreadsheet."""
        return self.get_file_extension() in ['.xls', '.xlsx', '.ods', '.csv']
    
    def is_presentation(self):
        """Check if the document is a presentation."""
        return self.get_file_extension() in ['.ppt', '.pptx', '.odp']
