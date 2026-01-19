#!/bin/bash

# Kill any running Flask instances
echo "Stopping any running Flask instances..."
pkill -f "flask run" || true

# Clear Python cache
echo "Clearing Python cache..."
find . -type d -name "__pycache__" -exec rm -r {} +
find . -type f -name "*.pyc" -delete
find . -type f -name "*.pyo" -delete
find . -type d -name "*.egg-info" -exec rm -r {} +

# Restart the Flask application
echo "Starting Flask application..."
export FLASK_APP=run.py
export FLASK_ENV=development
nohup flask run --host=0.0.0.0 --port=5000 > flask.log 2>&1 &

echo "Flask application restarted. Check flask.log for details."
