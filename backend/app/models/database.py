from flask_sqlalchemy import SQLAlchemy as _BaseSQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager
from sqlalchemy.orm import declarative_base, configure_mappers, sessionmaker, relationship
from sqlalchemy import event

# Create the base class for all models
Base = declarative_base()

# Initialize extensions
db = _BaseSQLAlchemy(model_class=Base)
bcrypt = Bcrypt()
jwt = JWTManager()

# Create a session factory
Session = sessionmaker()

# Track if models have been imported to prevent circular imports
_models_imported = False

def init_db(app):
    """Initialize the database with the given Flask app."""
    global _models_imported
    
    # Configure SQLAlchemy
    app.config.setdefault('SQLALCHEMY_DATABASE_URI', 'sqlite:///app.db')
    app.config.setdefault('SQLALCHEMY_TRACK_MODIFICATIONS', False)
    
    # Initialize SQLAlchemy with the app
    db.init_app(app)
    
    # Import models here to register them with SQLAlchemy
    # The order of imports is important to resolve relationships correctly
    if not _models_imported:
        with app.app_context():
            # Import models
            from .user import User  # noqa: F401
            from .project import Project  # noqa: F401
            from .task import Task  # noqa: F401
            from .milestone import Milestone  # noqa: F401
            from .meeting import Meeting  # noqa: F401
            from .document import Document  # noqa: F401
            from .message import Message  # noqa: F401
            from .notification import Notification  # noqa: F401
            from .grade import Grade  # noqa: F401
            
            # Mark models as imported
            _models_imported = True
            
            # Process all pending relationship() configurations
            configure_mappers()
            
            # Create all tables
            db.create_all()