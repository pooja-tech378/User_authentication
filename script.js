/* ============================================
   SECUREAUTH — Authentication Logic
   ============================================ */

// ---- TAB SWITCHING ----
function switchTab(tab) {
  const loginForm    = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabLogin     = document.getElementById('tab-login');
  const tabRegister  = document.getElementById('tab-register');
  const indicator    = document.getElementById('tab-indicator');

  hideAlert();

  if (tab === 'login') {
    loginForm.classList.add('active-form');
    registerForm.classList.remove('active-form');
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    indicator.classList.remove('right');
  } else {
    registerForm.classList.add('active-form');
    loginForm.classList.remove('active-form');
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    indicator.classList.add('right');
  }
}

// ---- ALERT BANNER ----
function showAlert(message, type = 'error') {
  const banner  = document.getElementById('alert-banner');
  const msgEl   = document.getElementById('alert-message');
  const iconEl  = document.getElementById('alert-icon');

  banner.className = `alert-banner ${type}`;
  msgEl.textContent = message;
  iconEl.textContent = type === 'success' ? '✅' : '⚠️';
}

function hideAlert() {
  const banner = document.getElementById('alert-banner');
  banner.className = 'alert-banner hidden';
}

// ---- PASSWORD VISIBILITY TOGGLE ----
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  btn.innerHTML = isHidden
    ? `<svg class="eye-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
    : `<svg class="eye-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
}

// ---- PASSWORD STRENGTH ----
document.getElementById('reg-password').addEventListener('input', function () {
  const val      = this.value;
  const bar      = document.getElementById('strength-bar');
  const label    = document.getElementById('strength-label');
  const strength = getPasswordStrength(val);

  const configs = {
    0: { width: '0%',   color: 'transparent',              text: '' },
    1: { width: '25%',  color: '#ef4444',                  text: '🔴 Weak' },
    2: { width: '50%',  color: '#f59e0b',                  text: '🟡 Fair' },
    3: { width: '75%',  color: '#06b6d4',                  text: '🔵 Good' },
    4: { width: '100%', color: '#10b981',                  text: '🟢 Strong' },
  };

  const cfg = configs[strength];
  bar.style.width           = cfg.width;
  bar.style.backgroundColor = cfg.color;
  label.textContent         = cfg.text;
});

function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8)              score++;
  if (/[A-Z]/.test(password))           score++;
  if (/[0-9]/.test(password))           score++;
  if (/[^A-Za-z0-9]/.test(password))    score++;
  return score;
}

// ---- LOADING STATE ----
function setLoading(btnId, loaderId, loading) {
  const btn    = document.getElementById(btnId);
  const loader = document.getElementById(loaderId);
  const text   = btn.querySelector('.btn-text');

  if (loading) {
    btn.disabled = true;
    loader.classList.remove('hidden');
    text.style.opacity = '0.5';
  } else {
    btn.disabled = false;
    loader.classList.add('hidden');
    text.style.opacity = '1';
  }
}

// ---- LOCAL STORAGE HELPERS ----
function getUsers() {
  return JSON.parse(localStorage.getItem('sa_users') || '{}');
}

function saveUsers(users) {
  localStorage.setItem('sa_users', JSON.stringify(users));
}

function setSession(username) {
  sessionStorage.setItem('sa_user', username);
}

// ---- REGISTER ----
async function handleRegister(e) {
  e.preventDefault();
  hideAlert();

  const username = document.getElementById('reg-username').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm  = document.getElementById('reg-confirm').value;

  // Validations
  if (username.length < 3) {
    return showAlert('Username must be at least 3 characters long.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return showAlert('Please enter a valid email address.');
  }
  if (password.length < 6) {
    return showAlert('Password must be at least 6 characters long.');
  }
  if (password !== confirm) {
    return showAlert('Passwords do not match. Please try again.');
  }

  setLoading('register-btn', 'register-loader', true);

  // Simulate a short async delay (feels more real)
  await delay(800);

  const users = getUsers();

  if (users[username.toLowerCase()]) {
    setLoading('register-btn', 'register-loader', false);
    return showAlert('This username is already taken. Please choose another.');
  }

  // Store user (simple hash simulation — NOT for production)
  users[username.toLowerCase()] = {
    username,
    email,
    password: btoa(password), // base64 encoded (demo only)
    createdAt: new Date().toISOString(),
  };
  saveUsers(users);

  setLoading('register-btn', 'register-loader', false);
  showAlert(`Account created! Welcome, ${username}. Please sign in.`, 'success');

  // Reset form and switch to login after 1.5s
  document.getElementById('register-form').reset();
  document.getElementById('strength-bar').style.width = '0';
  document.getElementById('strength-label').textContent = '';
  setTimeout(() => switchTab('login'), 1500);
}

// ---- LOGIN ----
async function handleLogin(e) {
  e.preventDefault();
  hideAlert();

  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;

  if (!username || !password) {
    return showAlert('Please fill in all fields.');
  }

  setLoading('login-btn', 'login-loader', true);
  await delay(700);

  const users = getUsers();
  const user  = users[username.toLowerCase()];

  if (!user) {
    setLoading('login-btn', 'login-loader', false);
    return showAlert('No account found with that username.');
  }

  if (btoa(password) !== user.password) {
    setLoading('login-btn', 'login-loader', false);
    return showAlert('Incorrect password. Please try again.');
  }

  // ✅ Authentication successful
  setSession(user.username);
  showAlert(`Welcome back, ${user.username}! Redirecting…`, 'success');

  await delay(900);
  window.location.href = 'dashboard.html';
}

// ---- UTILITY ----
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ---- INIT: redirect if already logged in ----
(function init() {
  const loggedIn = sessionStorage.getItem('sa_user');
  if (loggedIn) window.location.href = 'dashboard.html';
})();
