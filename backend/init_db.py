from app import create_app, db
from app.models.user import User
from app.models.project import Project
from app.models.task import Task
from werkzeug.security import generate_password_hash

def init_database():
    app = create_app()
    
    with app.app_context():
        # Create all database tables
        db.create_all()
        
        # Create admin user if not exists
        admin = User.query.filter_by(email='admin@example.com').first()
        if not admin:
            admin = User(
                username='admin',
                email='admin@example.com',
                password=generate_password_hash('admin123', method='sha256'),
                role='admin',
                first_name='Admin',
                last_name='User',
                is_active=True
            )
            db.session.add(admin)
            db.session.commit()
            print("Created admin user")
        
        print("Database initialized successfully!")

if __name__ == '__main__':
    init_database()
