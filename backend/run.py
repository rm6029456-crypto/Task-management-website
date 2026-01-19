from app import create_app
import os

# Create the application instance
app = create_app()

if __name__ == '__main__':
    # Run the application
    app.run(
        host=os.getenv('HOST', '0.0.0.0'),
        port=int(os.getenv('PORT', 5000)),
        debug=os.getenv('FLASK_ENV') == 'development'
    )