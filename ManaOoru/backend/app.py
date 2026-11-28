
import os
from datetime import datetime, timezone, timedelta
from functools import wraps

import jwt

from flask import Flask, jsonify, request, g
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

from database import get_connection, initialize_database


# ==========================================
# APPLICATION CONFIGURATION
# ==========================================

app = Flask(__name__)

CORS(app, origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173"
])

app.config["SECRET_KEY"] = os.environ.get(
    "MANAOORU_SECRET_KEY",
    "dev-only-change-this-secret-before-deployment"
)

TOKEN_EXPIRY_HOURS = 24

VALID_STATUSES = ["Pending", "In Progress", "Resolved"]

# ==========================================
# CREATE FIXED ADMIN ACCOUNT
# ==========================================

def create_admin_account():

    name = os.environ.get("ADMIN_NAME", "ManaOoru Admin").strip()
    email = os.environ.get(
        "ADMIN_EMAIL", "admin@manaooru.com"
    ).strip().lower()

    password = os.environ.get("ADMIN_PASSWORD")

    if not password or len(password) < 12:
        raise ValueError(
            "Set ADMIN_PASSWORD to a password of at least 12 characters."
        )

    connection = get_connection()

    try:
        existing = connection.execute(
            "SELECT user_id, role FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if existing:
            if existing["role"] == "admin":
                print("Admin account already exists!")
                return

            raise ValueError(
                "This email belongs to a normal user. "
                "Choose a different admin email."
            )

        password_hash = generate_password_hash(password)

        connection.execute("""
            INSERT INTO users (name, email, password_hash, role)
            VALUES (?, ?, ?, 'admin')
        """, (name, email, password_hash))

        connection.commit()

        print("Admin account created successfully!")

    finally:
        connection.close()
# ==========================================
# JWT TOKEN
# ==========================================

def generate_token(user_id):

    now = datetime.now(timezone.utc)

    payload = {
        "sub": str(user_id),
        "user_id": user_id,
        "iat": now,
        "exp": now + timedelta(hours=TOKEN_EXPIRY_HOURS)
    }

    return jwt.encode(
        payload,
        app.config["SECRET_KEY"],
        algorithm="HS256"
    )


# ==========================================
# AUTHENTICATION
# ==========================================

def token_required(function):

    @wraps(function)
    def decorated(*args, **kwargs):

        auth_header = request.headers.get("Authorization", "")

        if not auth_header.startswith("Bearer "):
            return jsonify({
                "error": "Authentication token is required."
            }), 401

        token = auth_header.split(" ", 1)[1].strip()

        try:
            payload = jwt.decode(
                token,
                app.config["SECRET_KEY"],
                algorithms=["HS256"]
            )

            g.current_user_id = int(payload["user_id"])

        except jwt.ExpiredSignatureError:
            return jsonify({
                "error": "Session expired. Please login again."
            }), 401

        except (jwt.InvalidTokenError, ValueError, KeyError, TypeError):
            return jsonify({
                "error": "Invalid authentication token."
            }), 401

        return function(*args, **kwargs)

    return decorated


def admin_required(function):

    @wraps(function)
    @token_required
    def decorated(*args, **kwargs):

        connection = get_connection()

        try:
            user = connection.execute(
                "SELECT role FROM users WHERE user_id = ?",
                (g.current_user_id,)
            ).fetchone()

            if user is None or user["role"] != "admin":
                return jsonify({
                    "error": "Admin access required."
                }), 403

        finally:
            connection.close()

        return function(*args, **kwargs)

    return decorated


# ==========================================
# HOME
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return "Welcome to ManaOoru Backend!"


# ==========================================
# HEALTH CHECK
# ==========================================

@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "status": "success",
        "message": "ManaOoru backend is running!"
    }), 200


# ==========================================
# REGISTER
# ==========================================

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Please send valid JSON."}), 400

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not all(
        isinstance(value, str)
        for value in [name, email, password]
    ):
        return jsonify({
            "error": "Name, email and password are required."
        }), 400

    name = name.strip()
    email = email.strip().lower()

    if not name or not email or not password:
        return jsonify({"error": "All fields are required."}), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must contain at least 8 characters."
        }), 400

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({"error": "Enter a valid email address."}), 400

    connection = get_connection()

    try:
        cursor = connection.cursor()

        existing = cursor.execute(
            "SELECT user_id FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if existing:
            return jsonify({
                "error": "Email already registered."
            }), 409

        password_hash = generate_password_hash(password)

        cursor.execute("""
            INSERT INTO users (name, email, password_hash, role)
            VALUES (?, ?, ?, 'user')
        """, (name, email, password_hash))

        connection.commit()

        return jsonify({
            "message": "User registered successfully!",
            "user_id": cursor.lastrowid
        }), 201

    except Exception:
        connection.rollback()
        app.logger.exception("Registration failed")
        return jsonify({"error": "Registration failed."}), 500

    finally:
        connection.close()


# ==========================================
# LOGIN
# ==========================================

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Please send valid JSON."}), 400

    email = data.get("email")
    password = data.get("password")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "error": "Email and password are required."
        }), 400

    email = email.strip().lower()

    if not email or not password:
        return jsonify({
            "error": "Email and password are required."
        }), 400

    connection = get_connection()

    try:
        user = connection.execute("""
            SELECT user_id, name, email, password_hash, role
            FROM users
            WHERE email = ?
        """, (email,)).fetchone()

        if user is None or not check_password_hash(
            user["password_hash"], password
        ):
            return jsonify({
                "error": "Invalid email or password."
            }), 401

        token = generate_token(user["user_id"])

        return jsonify({
            "message": "Login successful!",
            "user_id": user["user_id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "access_token": token,
            "token_type": "Bearer",
            "expires_in": TOKEN_EXPIRY_HOURS * 3600
        }), 200

    finally:
        connection.close()


# ==========================================
# USER PROFILE
# ==========================================

@app.route("/api/profile", methods=["GET"])
@token_required
def profile():

    connection = get_connection()

    try:
        user = connection.execute("""
            SELECT user_id, name, email, role, created_at
            FROM users
            WHERE user_id = ?
        """, (g.current_user_id,)).fetchone()

        if user is None:
            return jsonify({"error": "User not found."}), 404

        return jsonify({
            "message": "Profile retrieved successfully!",
            "user": dict(user)
        }), 200

    finally:
        connection.close()


# ==========================================
# SUBMIT COMPLAINT
# ==========================================

@app.route("/api/complaints", methods=["POST"])
@token_required
def submit_complaint():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Please send valid JSON."}), 400

    category = data.get("category")
    description = data.get("description")
    location = data.get("location")
    language = data.get("language", "en-IN")

    if not all(
        isinstance(value, str)
        for value in [category, description, location, language]
    ):
        return jsonify({
            "error": "All complaint fields are required."
        }), 400

    category = category.strip()
    description = description.strip()
    location = location.strip()
    language = language.strip()

    if not all([category, description, location, language]):
        return jsonify({"error": "All fields are required."}), 400

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO complaints
            (user_id, category, description, location, language)
            VALUES (?, ?, ?, ?, ?)
        """, (
            g.current_user_id,
            category,
            description,
            location,
            language
        ))

        connection.commit()

        return jsonify({
            "message": "Complaint submitted successfully!",
            "complaint_id": cursor.lastrowid,
            "status": "Pending"
        }), 201

    finally:
        connection.close()


# ==========================================
# USER COMPLAINT HISTORY
# ==========================================

@app.route("/api/complaints", methods=["GET"])
@token_required
def get_complaints():

    connection = get_connection()

    try:
        complaints = connection.execute("""
            SELECT
                complaint_id,
                category,
                description,
                location,
                language,
                status,
                created_at
            FROM complaints
            WHERE user_id = ?
            ORDER BY created_at DESC
        """, (g.current_user_id,)).fetchall()

        return jsonify({
            "message": "Complaints retrieved successfully!",
            "complaints": [dict(row) for row in complaints]
        }), 200

    finally:
        connection.close()


# ==========================================
# ADMIN: VIEW ALL COMPLAINTS
# ==========================================

@app.route("/api/admin/complaints", methods=["GET"])
@admin_required
def admin_get_complaints():

    connection = get_connection()

    try:
        complaints = connection.execute("""
            SELECT
                c.complaint_id,
                c.user_id,
                u.name AS user_name,
                c.category,
                c.description,
                c.location,
                c.language,
                c.status,
                c.created_at
            FROM complaints c
            JOIN users u ON c.user_id = u.user_id
            ORDER BY c.created_at DESC
        """).fetchall()

        return jsonify({
            "complaints": [dict(row) for row in complaints]
        }), 200

    finally:
        connection.close()


# ==========================================
# ADMIN: UPDATE COMPLAINT STATUS
# ==========================================

@app.route(
    "/api/admin/complaints/<int:complaint_id>",
    methods=["PATCH"]
)
@admin_required
def update_complaint_status(complaint_id):

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Please send valid JSON."}), 400

    status = data.get("status")

    if status not in VALID_STATUSES:
        return jsonify({
            "error": "Invalid complaint status."
        }), 400

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE complaints
            SET status = ?
            WHERE complaint_id = ?
        """, (status, complaint_id))

        if cursor.rowcount == 0:
            return jsonify({"error": "Complaint not found."}), 404

        connection.commit()

        return jsonify({
            "message": "Complaint status updated successfully!",
            "complaint_id": complaint_id,
            "status": status
        }), 200

    finally:
        connection.close()


# ==========================================
# RUN SERVER
# ==========================================

initialize_database()

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
