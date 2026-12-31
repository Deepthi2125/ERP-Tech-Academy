from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
import sqlite3
import os
from dotenv import load_dotenv
import secrets
import hashlib
import threading
import time
import smtplib
import ssl
import logging
from email.message import EmailMessage
from html import escape
from datetime import datetime, timezone

# Load environment variables from the .env file located beside this main.py.
# This works whether Uvicorn is started from the project root or backend folder.
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_FILE = os.path.join(BACKEND_DIR, ".env")
load_dotenv(dotenv_path=ENV_FILE, override=True)

DB_PATH = os.getenv("DB_PATH", os.path.join(BACKEND_DIR, "academy.db")).strip()
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "academyadmin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com").strip()
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "").strip()
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "").strip()
SMTP_FROM = os.getenv("SMTP_FROM", "erptechacademy@gmail.com").strip()
ENQUIRY_NOTIFICATION_EMAIL = os.getenv("ENQUIRY_NOTIFICATION_EMAIL", "erptechacademy@gmail.com").strip()
SMTP_USE_TLS = os.getenv("SMTP_USE_TLS", "true").strip().lower() == "true"
logger = logging.getLogger(__name__)

# Simple per-process protection against repeated failed admin login attempts.
# For a public production deployment, use a persistent/shared rate limiter.
MAX_FAILED_ATTEMPTS = 5
LOCKOUT_SECONDS = 300
_login_attempts = {}
_login_lock = threading.Lock()
security = HTTPBasic()

app = FastAPI(title="ERP Tech Academy API", version="1.1.0")

# Local development only. Add the exact deployed frontend origin before deployment.
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

COURSES = [
    {
        "id": 1,
        "name": "Oracle Fusion Finance Training",
        "description": "Learn the core financials flow and business processes in Oracle Fusion.",
        "topics": ["General Ledger", "Accounts Payable", "Accounts Receivable", "Fixed Assets", "Cash Management", "Tax"],
        "duration": "To be confirmed by the academy",
    },
    {
        "id": 2,
        "name": "Resume / Interview Preparation",
        "description": "Practice technical and HR interviews with structured guidance.",
        "topics": ["Concept revision", "Scenario-based questions", "Mock interviews", "HR preparation"],
        "duration": "Included with training (confirm academy policy)",
    },
]


def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def hash_password(password: str, salt: bytes | None = None) -> tuple[str, str]:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 310_000)
    return salt.hex(), digest.hex()


def verify_password(password: str, salt_hex: str, hash_hex: str) -> bool:
    salt = bytes.fromhex(salt_hex)
    _, calculated = hash_password(password, salt)
    return secrets.compare_digest(calculated, hash_hex)


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS registrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                qualification TEXT NOT NULL,
                course TEXT NOT NULL,
                mode TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        registration_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(registrations)").fetchall()
        }
        if "status" not in registration_columns:
            connection.execute("ALTER TABLE registrations ADD COLUMN status TEXT NOT NULL DEFAULT 'Pending'")
        connection.execute("""
            CREATE TABLE IF NOT EXISTS enquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                interest TEXT NOT NULL,
                message TEXT DEFAULT '',
                created_at TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Pending'
            )
        """)
        enquiry_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(enquiries)").fetchall()
        }
        if "status" not in enquiry_columns:
            connection.execute("ALTER TABLE enquiries ADD COLUMN status TEXT NOT NULL DEFAULT 'Pending'")

        connection.execute("""
            CREATE TABLE IF NOT EXISTS admin_credentials (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                username TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL
            )
        """)
        existing_admin = connection.execute("SELECT id FROM admin_credentials WHERE id = 1").fetchone()
        if existing_admin is None and ADMIN_PASSWORD:
            salt, password_hash_value = hash_password(ADMIN_PASSWORD)
            connection.execute(
                "INSERT INTO admin_credentials (id, username, password_salt, password_hash) VALUES (1, ?, ?, ?)",
                (ADMIN_USERNAME, salt, password_hash_value),
            )


initialize_database()


class StudentRegistrationCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    phone: str = Field(min_length=7, max_length=20)
    qualification: str = Field(min_length=2, max_length=120)
    course: str = Field(min_length=2, max_length=100)
    mode: str = Field(min_length=2, max_length=30)


class EnquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    phone: str = Field(min_length=7, max_length=20)
    interest: str = Field(min_length=2, max_length=100)
    message: str = Field(default="", max_length=1000)


class ChangePasswordRequest(BaseModel):
    new_password: str = Field(min_length=8, max_length=128)


def get_admin_record():
    with get_connection() as connection:
        row = connection.execute(
            "SELECT username, password_salt, password_hash FROM admin_credentials WHERE id = 1"
        ).fetchone()
    return row


def verify_admin(request: Request, credentials: HTTPBasicCredentials = Depends(security)):
    client_ip = request.client.host if request.client else "unknown"
    now = time.monotonic()

    with _login_lock:
        attempts = _login_attempts.get(client_ip, {"count": 0, "locked_until": 0})
        if attempts["locked_until"] > now:
            raise HTTPException(
                status_code=429,
                detail="Too many failed login attempts. Please try again later.",
                headers={"Retry-After": str(int(attempts["locked_until"] - now))},
            )
        if attempts["locked_until"] and attempts["locked_until"] <= now:
            attempts = {"count": 0, "locked_until": 0}

    # Prefer the stored database credentials. A password changed through the
    # dashboard will continue working after an API restart.
    admin_record = get_admin_record()
    if admin_record:
        expected_username = admin_record["username"]
        password_ok = verify_password(
            credentials.password, admin_record["password_salt"], admin_record["password_hash"]
        )
    else:
        # First-run fallback when no database admin record exists.
        if not ADMIN_PASSWORD:
            raise HTTPException(status_code=503, detail="Admin login is not configured.")
        expected_username = ADMIN_USERNAME
        password_ok = secrets.compare_digest(credentials.password, ADMIN_PASSWORD)

    username_ok = secrets.compare_digest(credentials.username, expected_username)
    if not (username_ok and password_ok):
        with _login_lock:
            attempts = _login_attempts.get(client_ip, {"count": 0, "locked_until": 0})
            attempts["count"] += 1
            if attempts["count"] >= MAX_FAILED_ATTEMPTS:
                attempts["locked_until"] = time.monotonic() + LOCKOUT_SECONDS
            _login_attempts[client_ip] = attempts
        raise HTTPException(
            status_code=401,
            detail="Incorrect admin username or password.",
            headers={"WWW-Authenticate": "Basic"},
        )

    with _login_lock:
        _login_attempts.pop(client_ip, None)
    return credentials.username


@app.get("/")
def home():
    return {"message": "Welcome to ERP Tech Academy API", "status": "ok"}


@app.get("/api/courses")
def get_courses():
    return COURSES


def send_registration_notification(registration: StudentRegistrationCreate, registration_id: int) -> bool:
    """Send the academy an email when a student submits a registration."""
    if not SMTP_USERNAME or not SMTP_PASSWORD:
        logger.warning("Registration notification email is not configured.")
        return False

    message = EmailMessage()
    message["Subject"] = f"New student registration #{registration_id} - ERP Tech Academy"
    message["From"] = SMTP_FROM
    message["To"] = ENQUIRY_NOTIFICATION_EMAIL
    message["Reply-To"] = registration.email.strip()
    message.set_content(
        f"""A new student registration was submitted on the ERP Tech Academy website.

Registration ID: {registration_id}
Full name: {registration.full_name.strip()}
Email: {registration.email.strip()}
Phone: {registration.phone.strip()}
Highest qualification: {registration.qualification.strip()}
Course: {registration.course.strip()}
Training mode: {registration.mode.strip()}

Submitted at: {datetime.now(timezone.utc).isoformat()}
"""
    )
    message.add_alternative(
        f"""
        <div style="font-family:Arial,sans-serif;color:#173451">
          <h2>New student registration #{registration_id}</h2>
          <table style="border-collapse:collapse">
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Full name</td><td>{escape(registration.full_name.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Email</td><td>{escape(registration.email.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Phone</td><td>{escape(registration.phone.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Highest qualification</td><td>{escape(registration.qualification.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Course</td><td>{escape(registration.course.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Training mode</td><td>{escape(registration.mode.strip())}</td></tr>
          </table>
        </div>
        """,
        subtype="html",
    )

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=30) as smtp:
            smtp.ehlo()
            if SMTP_USE_TLS:
                smtp.starttls(context=ssl.create_default_context())
                smtp.ehlo()
            smtp.login(SMTP_USERNAME.strip(), SMTP_PASSWORD)
            smtp.send_message(message)
        return True
    except (smtplib.SMTPException, OSError) as error:
        logger.error("Could not send registration notification email: %s", error)
        return False


@app.post("/api/registrations", status_code=201)
def create_registration(registration: StudentRegistrationCreate):
    with get_connection() as connection:
        cursor = connection.execute(
            """INSERT INTO registrations
            (full_name, email, phone, qualification, course, mode, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (
                registration.full_name.strip(), registration.email.strip(), registration.phone.strip(),
                registration.qualification.strip(), registration.course.strip(), registration.mode.strip(),
                datetime.now(timezone.utc).isoformat(),
            ),
        )
        registration_id = cursor.lastrowid
    email_sent = send_registration_notification(registration, registration_id)
    return {
        "message": "Your registration details have been submitted successfully.",
        "registration_id": registration_id,
        "email_sent": email_sent,
    }


def send_enquiry_notification(enquiry: EnquiryCreate, enquiry_id: int) -> bool:
    if not SMTP_USERNAME or not SMTP_PASSWORD:
        logger.warning("Enquiry notification email is not configured.")
        return False

    message = EmailMessage()
    message["Subject"] = f"New website enquiry #{enquiry_id} - ERP Tech Academy"
    message["From"] = SMTP_FROM
    message["To"] = ENQUIRY_NOTIFICATION_EMAIL
    message["Reply-To"] = enquiry.email.strip()

    message.set_content(
        f"""A new enquiry was submitted on the ERP Tech Academy website.

Enquiry ID: {enquiry_id}
Full name: {enquiry.full_name.strip()}
Email: {enquiry.email.strip()}
Phone: {enquiry.phone.strip()}
Interested in: {enquiry.interest.strip()}

Message:
{enquiry.message.strip() or "No message provided."}

Submitted at: {datetime.now(timezone.utc).isoformat()}
"""
    )

    message.add_alternative(
        f"""
        <div style="font-family:Arial,sans-serif;color:#173451">
          <h2 style="margin-bottom:20px">New website enquiry #{enquiry_id}</h2>
          <table style="border-collapse:collapse">
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Full name</td><td>{escape(enquiry.full_name.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Email</td><td>{escape(enquiry.email.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Phone</td><td>{escape(enquiry.phone.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold">Interested in</td><td>{escape(enquiry.interest.strip())}</td></tr>
            <tr><td style="padding:6px 16px 6px 0;font-weight:bold;vertical-align:top">Message</td><td>{escape(enquiry.message.strip() or "No message provided.")}</td></tr>
          </table>
        </div>
        """,
        subtype="html",
    )

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=30) as smtp:
            smtp.ehlo()
            if SMTP_USE_TLS:
                smtp.starttls(context=ssl.create_default_context())
                smtp.ehlo()
            smtp.login(SMTP_USERNAME.strip(), SMTP_PASSWORD)
            smtp.send_message(message)
        return True
    except smtplib.SMTPException as error:
        logger.error("Could not send enquiry notification email: %s", error)
        return False
    except OSError as error:
        logger.error("Could not connect to the enquiry notification SMTP server: %s", error)
        return False


@app.post("/api/enquiries", status_code=201)
def create_enquiry(enquiry: EnquiryCreate):
    with get_connection() as connection:
        cursor = connection.execute(
            """INSERT INTO enquiries
            (full_name, email, phone, interest, message, created_at)
            VALUES (?, ?, ?, ?, ?, ?)""",
            (
                enquiry.full_name.strip(), enquiry.email.strip(), enquiry.phone.strip(),
                enquiry.interest.strip(), enquiry.message.strip(), datetime.now(timezone.utc).isoformat(),
            ),
        )
        enquiry_id = cursor.lastrowid
    email_sent = send_enquiry_notification(enquiry, enquiry_id)
    return {
        "message": "Thank you. Your enquiry has been submitted.",
        "enquiry_id": enquiry_id,
        "email_sent": email_sent,
    }


@app.post("/api/admin/change-password")
def change_admin_password(
    request_data: ChangePasswordRequest,
    admin: str = Depends(verify_admin),
):
    new_password = request_data.new_password
    if new_password.strip() != new_password:
        raise HTTPException(status_code=400, detail="Password cannot start or end with spaces.")
    if len(new_password) < 8:
        raise HTTPException(status_code=400, detail="Password must contain at least 8 characters.")

    salt, password_hash_value = hash_password(new_password)
    with get_connection() as connection:
        connection.execute(
            "UPDATE admin_credentials SET password_salt = ?, password_hash = ? WHERE id = 1",
            (salt, password_hash_value),
        )
    return {"message": "Admin password changed successfully. Please sign in again with the new password."}


@app.get("/api/admin/registrations")
def list_registrations(admin: str = Depends(verify_admin)):
    with get_connection() as connection:
        rows = connection.execute("SELECT * FROM registrations ORDER BY id DESC").fetchall()
    return [dict(row) for row in rows]


@app.patch("/api/admin/registrations/{registration_id}/status")
def update_registration_status(
    registration_id: int,
    status: str,
    admin: str = Depends(verify_admin),
):
    if status not in {"Pending", "Approved", "Rejected"}:
        raise HTTPException(status_code=400, detail="Status must be Pending, Approved or Rejected.")
    with get_connection() as connection:
        cursor = connection.execute(
            "UPDATE registrations SET status = ? WHERE id = ?",
            (status, registration_id),
        )
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Registration not found.")
    return {"message": "Registration status updated successfully."}


@app.get("/api/admin/enquiries")
def list_enquiries(admin: str = Depends(verify_admin)):
    with get_connection() as connection:
        rows = connection.execute("SELECT * FROM enquiries ORDER BY id DESC").fetchall()
    return [dict(row) for row in rows]

@app.patch("/api/admin/enquiries/{enquiry_id}/status")
def update_enquiry_status(
    enquiry_id: int,
    status: str,
    admin: str = Depends(verify_admin),
):
    if status not in {"Pending", "Replied"}:
        raise HTTPException(status_code=400, detail="Status must be Pending or Replied.")
    with get_connection() as connection:
        cursor = connection.execute(
            "UPDATE enquiries SET status = ? WHERE id = ?",
            (status, enquiry_id),
        )
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Enquiry not found.")
    return {"message": "Enquiry status updated successfully."}


# The Docker build puts the compiled frontend in ./static. Mounted last so API routes match first.
STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
if os.path.isdir(STATIC_DIR):
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="website")
