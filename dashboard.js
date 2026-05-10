/* ============================================
   SECUREAUTH — Dashboard Logic
   ============================================ */

(function () {
  // ---- AUTH GUARD: redirect to login if no session ----
  const username = sessionStorage.getItem('sa_user');
  if (!username) {
    window.location.replace('index.html');
    return;
  }

  // ---- POPULATE DATA ----
  const users    = JSON.parse(localStorage.getItem('sa_users') || '{}');
  const userData = users[username.toLowerCase()] || {};

  // Nav elements
  document.getElementById('nav-username').textContent   = username;
  document.getElementById('user-avatar').textContent    = username.charAt(0).toUpperCase();

  // Welcome title
  document.getElementById('welcome-name').textContent   = username;

  // Session time
  const now = new Date();
  document.getElementById('login-time').textContent     = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Account info rows
  document.getElementById('info-username').textContent  = userData.username  || username;
  document.getElementById('info-email').textContent     = userData.email     || '—';
  document.getElementById('info-last-login').textContent = now.toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  if (userData.createdAt) {
    const created = new Date(userData.createdAt);
    document.getElementById('info-created').textContent = created.toLocaleDateString([], {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  } else {
    document.getElementById('info-created').textContent = '—';
  }
})();

// ---- LOGOUT ----
function handleLogout() {
  sessionStorage.removeItem('sa_user');
  window.location.href = 'index.html';
}
