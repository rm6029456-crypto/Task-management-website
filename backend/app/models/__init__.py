"""Models package for the application.

This package contains all the database models for the application.
"""

# Import the database instance and extensions first
from .database import db, bcrypt, jwt, init_db, Base, Session

# Import all models to ensure they are registered with SQLAlchemy
# We'll use lazy imports to prevent circular imports

# This will be populated by the init_db function
models_initialized = False

def register_models(app):
    """Register all models with the Flask application.
    
    This function initializes the database and ensures all models are registered.
    """
    # Initialize the database with the Flask app
    # The models will be imported inside init_db
    init_db(app)