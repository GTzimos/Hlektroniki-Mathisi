(function () {
  const AUTH_SESSION_KEY = 'eportfolio_session';

  function updateThemeButton() {
    const btn = document.getElementById('auth-theme-toggle');
    if (!btn) return;
    const isDark = document.body.classList.contains('dark-theme');
    btn.textContent = isDark ? '☀ Light' : '🌙 Dark';
  }

  function applyTheme(theme) {
    document.body.classList.toggle('dark-theme', theme === 'dark');
    updateThemeButton();
  }

  function toggleTheme() {
    const isDark = document.body.classList.contains('dark-theme');
    const nextTheme = isDark ? 'light' : 'dark';
    localStorage.setItem('theme', nextTheme);
    applyTheme(nextTheme);
  }

  function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(savedTheme || (systemPrefersDark ? 'dark' : 'light'));
    const btn = document.getElementById('auth-theme-toggle');
    if (btn) btn.addEventListener('click', toggleTheme);
  }

  function getSessionUser() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY));
    } catch {
      return null;
    }
  }

  function setSessionUser(user) {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  }

  function setMode(mode) {
    const isLogin = mode === 'login';
    document.getElementById('form-login').style.display = isLogin ? 'block' : 'none';
    document.getElementById('form-signup').style.display = isLogin ? 'none' : 'block';
    document.getElementById('auth-tab-login').classList.toggle('active', isLogin);
    document.getElementById('auth-tab-signup').classList.toggle('active', !isLogin);
    hideError();
  }

  function showError(message) {
    const box = document.getElementById('auth-error');
    box.textContent = message;
    box.style.display = 'block';
  }

  function hideError() {
    const box = document.getElementById('auth-error');
    box.textContent = '';
    box.style.display = 'none';
  }

  async function authRequest(path, payload) {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Αποτυχία αιτήματος');
    return data;
  }

  async function handleLogin(event) {
    event.preventDefault();
    hideError();

    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      showError('Συμπλήρωσε email και password.');
      return;
    }

    try {
      const data = await authRequest('/api/login', { email, password });
      setSessionUser(data.user);
      window.location.href = 'index.html';
    } catch (err) {
      showError(err.message + ' (Έλεγξε ότι τρέχει ο SQLite server)');
    }
  }

  async function handleSignup(event) {
    event.preventDefault();
    hideError();

    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim().toLowerCase();
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;

    if (!name || !email || !password || !confirm) {
      showError('Συμπλήρωσε όλα τα πεδία.');
      return;
    }
    if (password.length < 6) {
      showError('Το password πρέπει να έχει τουλάχιστον 6 χαρακτήρες.');
      return;
    }
    if (password !== confirm) {
      showError('Τα password δεν ταιριάζουν.');
      return;
    }

    try {
      const data = await authRequest('/api/signup', { name, email, password });
      setSessionUser(data.user);
      window.location.href = 'index.html';
    } catch (err) {
      showError(err.message + ' (Έλεγξε ότι τρέχει ο SQLite server)');
    }
  }

  function init() {
    initTheme();
    const user = getSessionUser();
    if (user && user.email) {
      window.location.href = 'index.html';
      return;
    }

    document.getElementById('auth-tab-login').addEventListener('click', function () { setMode('login'); });
    document.getElementById('auth-tab-signup').addEventListener('click', function () { setMode('signup'); });
    document.getElementById('form-login').addEventListener('submit', handleLogin);
    document.getElementById('form-signup').addEventListener('submit', handleSignup);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
