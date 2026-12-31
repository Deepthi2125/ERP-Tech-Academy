# ERP Tech Academy — Starter Website

A starter full-stack website for ERP Tech Academy (Oracle Fusion Finance Training).

## Stack
- Frontend: React + Vite
- Backend: Python + FastAPI
- Database: SQLite

## Features
- Public home page, course overview, training approach, interview support and placement assistance sections
- Student enquiry form
- Student registration form (saved to SQLite)
- Admin endpoint to view registrations
- FastAPI endpoints for courses and enquiries
- SQLite storage for enquiries
- Basic admin enquiries endpoint protected by an API key

## Run the backend
```bash
cd backend
python -m venv venv
# Windows PowerShell:
venv\Scripts\Activate.ps1
# macOS/Linux:
# source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
Backend: http://127.0.0.1:8000
API docs: http://127.0.0.1:8000/docs

## Email notifications
To email the academy when a student registers or submits an enquiry, configure these values in `backend/.env` and restart the backend:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=erptechacademy@gmail.com
SMTP_PASSWORD=your_google_app_password
SMTP_FROM=erptechacademy@gmail.com
ENQUIRY_NOTIFICATION_EMAIL=erptechacademy@gmail.com
SMTP_USE_TLS=true
```

`ENQUIRY_NOTIFICATION_EMAIL` is the inbox that receives both registration and enquiry alerts. For Gmail, use a Google App Password (with 2-Step Verification enabled), not your normal account password. Keep the password private and do not commit `backend/.env`. Without valid SMTP credentials, registrations and enquiries are still saved, but email notifications are not sent.

Set an admin key before running the backend:
```powershell
$env:ADMIN_API_KEY="change-this-to-a-private-key"
```
On macOS/Linux:
```bash
export ADMIN_API_KEY="change-this-to-a-private-key"
```

## Run the frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

If the backend URL changes, create `frontend/.env`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Important before publishing
Replace the sample phone/email/address and course descriptions with verified academy details.
Use HTTPS and a strong private ADMIN_API_KEY in production. Add proper admin login, hosting, backups and privacy/consent wording before collecting real student information.


## Admin dashboard (starter access control)

The public website has an **Admin** link. Admin endpoints use HTTP Basic authentication.
Set credentials before starting FastAPI:

```powershell
$env:ADMIN_USERNAME="academyadmin"
$env:ADMIN_PASSWORD="choose-a-long-private-password"
```

Then start the backend. Enter those credentials on the Admin login screen.
The password is held in the page's in-memory state only; it is not saved to local storage.
Use HTTPS in production. This is a starter single-admin login, not a complete production identity system.
