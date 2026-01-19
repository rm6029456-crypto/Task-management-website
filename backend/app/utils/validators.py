import re

def validate_email(email):
    """Validate email format using regex"""
    if not email:
        return False
    email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(email_regex, email) is not None

def validate_password(password):
    """
    Validate password strength:
    - Minimum 8 characters
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one number
    - At least one special character
    """
    if not password:
        return "Password is required"
    
    if len(password) < 8:
        return "Password must be at least 8 characters long"
    
    if not any(char.isupper() for char in password):
        return "Password must contain at least one uppercase letter"
    
    if not any(char.islower() for char in password):
        return "Password must contain at least one lowercase letter"
    
    if not any(char.isdigit() for char in password):
        return "Password must contain at least one number"
    
    special_characters = r'[!@#$%^&*(),.?":{}|<>]'
    if not re.search(special_characters, password):
        return "Password must contain at least one special character"
    
    return None
