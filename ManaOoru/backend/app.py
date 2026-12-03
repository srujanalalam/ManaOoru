
import os
import tempfile
from datetime import datetime, timezone, timedelta
from functools import wraps
from translator import translate_to_english
import jwt
from flask import Flask, jsonify, request, g
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
# Increase Hugging Face download timeouts before importing Whisper.
os.environ["HF_HUB_DOWNLOAD_TIMEOUT"] = "300"
os.environ["HF_HUB_ETAG_TIMEOUT"] = "60"

from faster_whisper import WhisperModel

from database import get_connection, initialize_database
from classifier import classify_complaint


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

app.config["MAX_CONTENT_LENGTH"] = 25 * 1024 * 1024

TOKEN_EXPIRY_HOURS = 24

VALID_STATUSES = ["Pending", "In Progress", "Resolved"]

CLASSIFIER_CATEGORY_MAP = {
    "Garbage": "Garbage",
    "Road damage": "Roads",
    "Streetlight": "Streetlights",
    "Water supply": "Water",
    "Drainage": "Drainage"
}


# ==========================================
# FASTER-WHISPER MODEL
# ==========================================

_whisper_model = None


def get_whisper_model():
    global _whisper_model

    if _whisper_model is None:
        app.logger.info("Loading Faster-Whisper multilingual model...")

        _whisper_model = WhisperModel(
            "base",
            device="cpu",
            compute_type="int8"
        )

        app.logger.info("Faster-Whisper model is ready.")

    return _whisper_model


# ==========================================
# FASTER-WHISPER MODEL
# ==========================================

_whisper_model = None

def get_whisper_model():
    global _whisper_model

    if _whisper_model is None:
        app.logger.info("Loading Faster-Whisper multilingual model...")

        try:
            _whisper_model = WhisperModel(
                "base",
                device="cpu",
                compute_type="int8",
                download_root=os.path.join(
                    os.path.dirname(__file__),
                    "whisper_models"
                )
            )

            app.logger.info(
                "Faster-Whisper model loaded successfully!"
            )

        except Exception as error:
            app.logger.exception(
                "Unable to download or load Whisper model."
            )

            raise RuntimeError(
                "Unable to load the speech recognition model. "
                "Check your internet connection and try again."
            ) from error

    return _whisper_model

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
# MULTILINGUAL VOICE TRANSCRIPTION
# ==========================================

@app.route("/api/transcribe", methods=["POST"])
@token_required
def transcribe_voice():

    if "audio" not in request.files:
        return jsonify({
            "error": "Voice recording is missing."
        }), 400

    audio_file = request.files["audio"]

    if not audio_file or not audio_file.filename:
        return jsonify({
            "error": "Please record your complaint before stopping."
        }), 400

    temp_path = None

    try:
        # Save the uploaded recording temporarily.
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".webm"
        ) as temp_audio:

            audio_file.save(temp_audio)
            temp_path = temp_audio.name

        # Load the multilingual model on the first request.
        model = get_whisper_model()

        # Whisper automatically detects the spoken language.
        segments, info = model.transcribe(
            temp_path,
            beam_size=5,
            vad_filter=True
        )

        transcript = " ".join(
            segment.text.strip()
            for segment in segments
        ).strip()

        if not transcript:
            return jsonify({
                "error": "No clear speech was detected. Please try speaking again."
            }), 422
        
        print("WHISPER DETECTED LANGUAGE:", info.language)
        print("WHISPER LANGUAGE PROBABILITY:", info.language_probability)
        print("WHISPER TRANSCRIPT:", transcript)

        return jsonify({
            "transcript": transcript,
            "language": info.language or "unknown",
            "language_probability": round(
                float(info.language_probability or 0), 4
            )
        }), 200

    except Exception:
        app.logger.exception("Voice transcription failed")

        return jsonify({
            "error": "Voice transcription failed. Please try recording again."
        }), 500

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


@app.errorhandler(413)
def file_too_large(_error):

    return jsonify({
        "error": "The voice recording is too large. Please record a shorter complaint."
    }), 413


# ==========================================
# AI COMPLAINT CLASSIFICATION
# ==========================================

@app.route("/api/classify", methods=["POST"])
@token_required
def classify_complaint_route():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Please send valid JSON."
        }), 400

    description = data.get("description")

    if not isinstance(description, str) or not description.strip():
        return jsonify({
            "error": "A complaint description is required."
        }), 400

    # The frontend translates the complaint into English
    # before calling this existing classifier.

    result = classify_complaint(description.strip())

    classifier_category = result.get("category")

    if classifier_category is None:
        return jsonify({
            "category": None,
            "classifier_category": None,
            "confidence": result.get("confidence", 0.0),
            "needs_confirmation": True,
            "message": result.get(
                "message",
                "Please enter a valid complaint description."
            )
        }), 200

    frontend_category = CLASSIFIER_CATEGORY_MAP.get(
        classifier_category
    )

    if frontend_category is None:
        return jsonify({
            "error": "The classifier returned an unsupported category.",
            "classifier_category": classifier_category,
            "needs_confirmation": True
        }), 500

    return jsonify({
        "category": frontend_category,
        "classifier_category": classifier_category,
        "confidence": result.get("confidence", 0.0),
        "needs_confirmation": result.get("needs_confirmation", True),
        "message": result.get(
            "message",
            "Classification completed."
        )
    }), 200

# ==========================================
# AI TRANSLATION
# ==========================================

@app.route("/api/translate", methods=["POST"])
@token_required
def translate_complaint_route():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request."}), 400

    original_text = data.get("text", "")
    language = str(data.get("language", "en")).lower()

    if not isinstance(original_text, str) or not original_text.strip():
        return jsonify({"error": "Complaint text is required."}), 400

    original_text = original_text.strip()

    if any("\u0c00" <= char <= "\u0c7f" for char in original_text):
        language = "te"
    elif any("\u0900" <= char <= "\u097f" for char in original_text):
        language = "hi"

    try:
        english_text = translate_to_english(original_text, language)

        return jsonify({
            "original_text": original_text,
            "detected_language": language,
            "english_text": english_text
        }), 200

    except Exception:
        app.logger.exception("Translation failed")
        return jsonify({
            "error": "Translation failed. Please try again."
        }), 500
# ==========================================
# REGISTER
# ==========================================

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Please send valid JSON."
        }), 400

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
        return jsonify({
            "error": "All fields are required."
        }), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must contain at least 8 characters."
        }), 400

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({
            "error": "Enter a valid email address."
        }), 400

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

        return jsonify({
            "error": "Registration failed."
        }), 500

    finally:
        connection.close()


# ==========================================
# LOGIN
# ==========================================

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Please send valid JSON."
        }), 400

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
            return jsonify({
                "error": "User not found."
            }), 404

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
        return jsonify({
            "error": "Please send valid JSON."
        }), 400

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
        return jsonify({
            "error": "All fields are required."
        }), 400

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
        return jsonify({
            "error": "Please send valid JSON."
        }), 400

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
            return jsonify({
                "error": "Complaint not found."
            }), 404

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
    import os
    app.run(
        debug=False,
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000))
    )
