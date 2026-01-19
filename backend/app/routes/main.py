from flask import Blueprint, jsonify

main_bp = Blueprint('main', __name__)

@main_bp.route('/test')
def test():
    return jsonify({"status": "success", "message": "Backend is working!"})
