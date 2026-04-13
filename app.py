import os
import json
import hashlib
import pickle
import numpy as np
from flask import Flask, render_template, request, redirect, url_for, session, jsonify

app = Flask(__name__)
app.secret_key = 'cropwise-secret-key-2024'

# ── Simple file-based user store ──
USERS_FILE = os.path.join(os.path.dirname(__file__), 'users.json')

def load_users():
    if not os.path.exists(USERS_FILE):
        return {}
    with open(USERS_FILE, 'r') as f:
        return json.load(f)

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

# ── Auth API routes ──
@app.route('/api/signup', methods=['POST'])
def api_signup():
    data = request.get_json()
    name     = data.get('name', '').strip()
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({'success': False, 'message': 'All fields are required.'}), 400
    if len(password) < 6:
        return jsonify({'success': False, 'message': 'Password must be at least 6 characters.'}), 400

    users = load_users()
    if email in users:
        return jsonify({'success': False, 'message': 'An account with this email already exists.'}), 409

    users[email] = {'name': name, 'password': hash_password(password)}
    save_users(users)
    return jsonify({'success': True, 'message': f'Account created! Welcome, {name}!'})

@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.get_json()
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')

    users = load_users()
    user  = users.get(email)

    if not user or user['password'] != hash_password(password):
        return jsonify({'success': False, 'message': 'Invalid email or password.'}), 401

    session['user_email'] = email
    session['user_name']  = user['name']
    return jsonify({'success': True, 'name': user['name'], 'redirect': '/home'})

@app.route('/logout')
def logout():
    session.clear()
    return redirect('/')

# Try loading the model, use a dummy one if not present to avoid crash during testing
MODEL_PATH = 'model.pkl'
try:
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)
    print("Model loaded successfully.")
except FileNotFoundError:
    print(f"Warning: {MODEL_PATH} not found. Please ensure it's in the same directory. Using dummy predictor for testing.")
    class DummyModel:
        def predict(self, X):
            return np.array(['Rice'])
    model = DummyModel()

@app.route('/')
def login():
    return render_template('system_login.html')

@app.route('/signup')
def signup():
    return render_template('system_signup.html')

# Legacy pages kept as fallback
@app.route('/old-login')
def old_login():
    return render_template('login.html')

@app.route('/old-signup')
def old_signup():
    return render_template('signup.html')

@app.route('/cloud-login')
def cloud_login():
    return render_template('cloud_login.html')

@app.route('/system-login')
def system_login():
    return render_template('system_login.html')

@app.route('/system-signup')
def system_signup():
    return render_template('system_signup.html')

@app.route('/home')
def home():
    return render_template('home.html')

@app.route('/predict', methods=['POST'])
def predict():
    if request.method == 'POST':
        try:
            N = float(request.form['N'])
            P = float(request.form['P'])
            K = float(request.form['K'])
            temp = float(request.form['temp'])
            humidity = float(request.form['humidity'])
            ph = float(request.form['ph'])
            rainfall = float(request.form['rainfall'])

            # Model prediction
            features = np.array([[N, P, K, temp, humidity, ph, rainfall]])
            prediction = model.predict(features)
            crop_name = prediction[0]

            return render_template('result.html', crop=crop_name.capitalize())
        except Exception as e:
            return f"<h1 style='color:red;'>Error during prediction: {str(e)}</h1><a href='/home'>Go Back</a>"

if __name__ == '__main__':
    app.run(debug=True, use_reloader=False)
