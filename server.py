from flask import Flask, request, jsonify, send_from_directory
import sqlite3
import hashlib
import os
import hmac
import base64
import json
import time
import random
import smtplib
from email.message import EmailMessage
from datetime import datetime

app = Flask(__name__, static_folder='.', static_url_path='')
SECRET = 'toka_fitness_secret_key_2026'

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'toka_fitness.db')

# Optional: Add your Gmail & App Password to send real emails.
# Leave blank to print the 6-digit verification code in your VS Code terminal instead.
SMTP_EMAIL = ''
SMTP_APP_PASSWORD = ''

# Temporarily holds pending signups until the 6-digit code is verified
pending_signups = {}

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.executescript('''
        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            birth_date DATE NOT NULL,
            role TEXT DEFAULT 'customer',
            failed_logins INTEGER DEFAULT 0,
            lock_ends_at DATETIME,
            text_size TEXT DEFAULT 'normal',
            colour_mode TEXT DEFAULT 'standard',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS profiles (
            profile_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL UNIQUE,
            goal TEXT,
            experience_level TEXT,
            days_per_week INTEGER,
            has_health_concern INTEGER DEFAULT 0,
            has_given_health_consent INTEGER DEFAULT 0,
            consent_given_at DATETIME,
            eating_plan TEXT,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        );

        CREATE TABLE IF NOT EXISTS slots (
            slot_id INTEGER PRIMARY KEY AUTOINCREMENT,
            trainer_id INTEGER NOT NULL,
            starts_at DATETIME NOT NULL,
            duration_minutes INTEGER DEFAULT 60,
            FOREIGN KEY (trainer_id) REFERENCES users(user_id)
        );

        CREATE TABLE IF NOT EXISTS bookings (
            booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
            slot_id INTEGER NOT NULL UNIQUE,
            customer_id INTEGER NOT NULL,
            booked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (slot_id) REFERENCES slots(slot_id),
            FOREIGN KEY (customer_id) REFERENCES users(user_id)
        );

        CREATE TABLE IF NOT EXISTS activity_log (
            activity_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            activity_date DATE NOT NULL,
            activity_type TEXT NOT NULL,
            duration_minutes INTEGER NOT NULL,
            intensity TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        );

        CREATE TABLE IF NOT EXISTS weight_records (
            record_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            record_date DATE NOT NULL,
            weight_kg REAL NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        );
    ''')
    conn.commit()
    conn.close()

init_db()

def hash_password(password):
    salt = os.urandom(16)
    pwdhash = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000)
    return salt.hex() + ':' + pwdhash.hex()

def verify_password(stored_password, provided_password):
    try:
        salt_hex, stored_hash = stored_password.split(':')
        salt = bytes.fromhex(salt_hex)
        pwdhash = hashlib.pbkdf2_hmac('sha256', provided_password.encode('utf-8'), salt, 100000)
        return hmac.compare_digest(pwdhash.hex(), stored_hash)
    except Exception:
        return False

def create_token(payload):
    payload['exp'] = int(time.time() * 1000) + (2 * 60 * 60 * 1000)
    data = base64.urlsafe_b64encode(json.dumps(payload).encode('utf-8')).decode('utf-8')
    sig = hmac.new(SECRET.encode('utf-8'), data.encode('utf-8'), hashlib.sha256).hexdigest()
    return f"{data}.{sig}"

def verify_token(token):
    try:
        data, sig = token.split('.')
        expected_sig = hmac.new(SECRET.encode('utf-8'), data.encode('utf-8'), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            return None
        payload = json.loads(base64.urlsafe_b64decode(data.encode('utf-8')).decode('utf-8'))
        if int(time.time() * 1000) > payload.get('exp', 0):
            return None
        return payload
    except Exception:
        return None

def send_verification_email(recipient_email, full_name, code):
    # Always log to terminal so you can test immediately even without SMTP configured
    print(f"\n==========================================")
    print(f"VERIFICATION CODE FOR {recipient_email}: {code}")
    print(f"==========================================\n")

    if SMTP_EMAIL and SMTP_APP_PASSWORD:
        msg = EmailMessage()
        msg['Subject'] = 'ToKa Fitness - Your Verification Code'
        msg['From'] = SMTP_EMAIL
        msg['To'] = recipient_email
        msg.set_content(f"Hi {full_name},\n\nYour ToKa Fitness verification code is: {code}\n\nThis code expires in 10 minutes.")

        with smtplib.SMTP_SSL('smtp.gmail.com', 465) as smtp:
            smtp.login(SMTP_EMAIL, SMTP_APP_PASSWORD)
            smtp.send_message(msg)
        return True
    return False

# --- API ROUTES ---

@app.route('/bmi')
def bmi_page():
    return send_from_directory('.', 'bmi.html')

# Step 1: Validate signup details, check password match, and send 6-digit code
@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json() or {}
    full_name = (data.get('firstName') or data.get('name') or '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    confirm_password = data.get('confirmPassword', '')
    birth_date = data.get('birthDate', '').strip()

    if not full_name or not email or not password or not birth_date:
        return jsonify({'error': 'All fields are required.'}), 400

    if password != confirm_password:
        return jsonify({'error': 'Passwords do not match.'}), 400

    if len(password) < 8:
        return jsonify({'error': 'Password must be at least 8 characters.'}), 400

    # Check if email is already registered in SQLite
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT user_id FROM users WHERE email = ?', (email,))
    existing = cursor.fetchone()
    conn.close()

    if existing:
        return jsonify({'error': 'This email is already registered. Try logging in.'}), 409

    code = f"{random.randint(100000, 999999)}"
    pending_signups[email] = {
        'full_name': full_name,
        'email': email,
        'password_hash': hash_password(password),
        'birth_date': birth_date,
        'code': code,
        'expires_at': time.time() + 600  # 10 minutes
    }

    try:
        email_sent = send_verification_email(email, full_name, code)
    except Exception as e:
        return jsonify({'error': f'Failed to send email: {str(e)}'}), 500

    msg = f'Verification code sent to {email}!' if email_sent else f'Code sent! (Check VS Code terminal for demo code: {code})'
    return jsonify({'message': msg}), 200

# Step 2: Check code and insert verified user into SQLite database
@app.route('/api/verify-signup', methods=['POST'])
def verify_signup():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    code = data.get('code', '').strip()

    record = pending_signups.get(email)
    if not record:
        return jsonify({'error': 'No pending registration found. Please fill out the form again.'}), 400

    if time.time() > record['expires_at']:
        del pending_signups[email]
        return jsonify({'error': 'Verification code expired. Please sign up again.'}), 400

    if record['code'] != code:
        return jsonify({'error': 'Incorrect verification code. Please try again.'}), 400

    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            'INSERT INTO users (first_name, email, password_hash, birth_date) VALUES (?, ?, ?, ?)',
            (record['full_name'], record['email'], record['password_hash'], record['birth_date'])
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({'error': 'This email is already registered.'}), 409
    except Exception:
        conn.close()
        return jsonify({'error': 'Database error while saving user.'}), 500

    conn.close()
    del pending_signups[email]
    return jsonify({'message': 'Account verified and saved! Please log in.'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'error': 'Email and password are required.'}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()

    if not user:
        conn.close()
        return jsonify({'error': 'Email or password is incorrect.'}), 401

    try:
        if user['lock_ends_at']:
            lock_time = datetime.strptime(user['lock_ends_at'], '%Y-%m-%d %H:%M:%S')
            if datetime.now() < lock_time:
                conn.close()
                return jsonify({'error': 'Your account is locked for 15 minutes. Please try again later.'}), 403
    except Exception:
        pass

    if not verify_password(user['password_hash'], password):
        conn.close()
        return jsonify({'error': 'Email or password is incorrect.'}), 401

    token = create_token({'user_id': user['user_id'], 'first_name': user['first_name'], 'role': user['role']})
    conn.close()
    return jsonify({
        'message': 'Login successful!',
        'token': token,
        'user': {'name': user['first_name'], 'role': user['role']}
    }), 200

@app.route('/api/verify', methods=['GET'])
def verify():
    auth_header = request.headers.get('Authorization', '')
    token = auth_header.split(' ')[1] if ' ' in auth_header else ''
    decoded = verify_token(token)
    if not decoded:
        return jsonify({'error': 'Unauthorized'}), 401
    return jsonify({'valid': True, 'user': decoded}), 200

# Serve static frontend pages
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory('.', filename)

if __name__ == '__main__':
    app.run(port=3000, debug=True)
