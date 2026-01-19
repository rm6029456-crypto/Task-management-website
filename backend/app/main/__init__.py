from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

main_bp = Blueprint('main', __name__)

@main_bp.route('/')
def index():
    return {
        'message': 'Final Year Project Management System API',
        'version': '1.0.0',
        'status': 'running'
    }

@main_bp.route('/health')
def health_check():
    return jsonify({'status': 'healthy'}), 200

# Protected route example
@main_bp.route('/protected')
@jwt_required()
def protected():
    return jsonify({'message': 'This is a protected route'}), 200
