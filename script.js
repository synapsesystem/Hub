/* ================================
   STUDENT HUB — script.js v3.0
   Phase 1: Auth + Profiles + Dashboard
   ================================ */

/* ================================
   AUTH SYSTEM
   ================================ */
const Auth = {
  // Get all registered users
  getUsers() {
    return JSON.parse(localStorage.getItem('sh-users') || '{}');
  },

  // Save users object
  saveUsers(users) {
    localStorage.setItem('sh-users', JSON.stringify(users));
  },

  // Get currently logged-in user
  getUser() {
    const email = localStorage.getItem('sh-current-user');
    if (!email) return null;
    const users = this.getUsers();
    return users[email] || null;
  },

  // Register new user
  register(data) {
    const users = this.getUsers();
    if (users[data.email]) return { ok: false, msg: 'An account with this email already exists.' };
    users[data.email] = {
      ...data,
      joinDate: new Date().toISOString(),
      streak: 0,
      lastVisit: '',
      daysActive: 0,
      sessionsCompleted: 0,
      tasksDone: 0,
      activityLog: [],
    };
    this.saveUsers(users);
    localStorage.setItem('sh-current-user', data.email);
    return { ok: true };
  },

  // Login
  login(email, password) {
    const users = this.getUsers();
    const user  = users[email];
    if (!user) return { ok: false, msg: 'No account found with this email.' };
    if (user.password !== password) return { ok: false, msg: 'Incorrect password. Please try again.' };
    localStorage.setItem('sh-current-user', email);
    return { ok: true };
  },

  // Logout
  logout() {
    localStorage.removeItem('sh-current-user');
    window.location.href = 'login.html';
  },

  // Update user data
  updateUser(updates) {
    const email = localStorage.getItem('sh-current-user');
    if (!email) return;
    const users = this.getUsers();
    if (!users[email]) return;
    users[email] = { ...users[email], ...updates };
    this.saveUsers(users);
  },

  // Record today's visit + update streak
  recordVisit() {
    const user = this.getUser();
    if (!user) return;
    const today     = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let { streak = 0, lastVisit = '', daysActive = 0 } = user;

    if (lastVisit === today) return; // already logged today

    if (lastVisit === yesterday.toDateString()) streak += 1;
    else if (lastVisit) streak = 1;
    else streak = 1;

    daysActive += 1;

    // Add to activity log (keep last 70 entries)
    const log = user.activityLog || [];
    log.push({ date: today, level: 1 });
    if (log.length > 70) log.shift();

    this.updateUser({ streak, lastVisit: today, daysActive, activityLog: log });
  },

  // Require login — redirect if not logged in
  requireAuth() {
    if (!this.getUser()) {
      window.location.href = 'login.html';
    }
  },

  // Redirect if already logged in
  redirectIfLoggedIn() {
    if (this.getUser()) {
      window.location.href = 'dashboard.html';
    }
  }
};

/* Global logout function */
function logoutUser() { Auth.logout(); }

/* ================================
   NAV USER WIDGET — populate if logged in
   ================================ */
function initNavUser() {
  const user    = Auth.getUser();
  const navUser = document.getElementById('nav-user');
  if (!navUser) return;

  if (user) {
    const initials = ((user.firstName || '?')[0] + (user.lastName || '')[0]).toUpperCase();
    const avatarEl = document.getElementById('nav-avatar');
    const nameEl   = document.getElementById('nav-username');
    if (avatarEl) avatarEl.textContent = initials;
    if (nameEl)   nameEl.textContent   = user.firstName;
    navUser.style.display = 'flex';
  } else {
    // Replace nav-user with login link
    navUser.innerHTML = `<a href="login.html" class="btn btn-outline" style="font-size:12px;padding:8px 16px;">Sign In</a>`;
    navUser.style.display = 'flex';
  }
}

/* ================================
   LOGIN PAGE LOGIC
   ================================ */
function showTab(tab) {
  const panels  = ['login', 'register'];
  panels.forEach(p => {
    document.getElementById('panel-' + p)?.classList.remove('active');
    document.getElementById('tab-' + p + '-btn')?.classList.remove('active');
  });
  document.getElementById('panel-' + tab)?.classList.add('active');
  document.getElementById('tab-' + tab + '-btn')?.classList.add('active');
}

function togglePw(id, btn) {
  const input = document.getElementById(id);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
  btn.textContent = input.type === 'password' ? '👁' : '🙈';
}

function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('login-email')?.value.trim();
  const password = document.getElementById('login-password')?.value;
  const errEl    = document.getElementById('login-error');
  const btnText  = document.getElementById('login-btn-text');

  if (errEl) errEl.textContent = '';
  if (btnText) btnText.textContent = 'Signing in...';

  setTimeout(() => {
    const result = Auth.login(email, password);
    if (!result.ok) {
      if (errEl) errEl.textContent = result.msg;
      if (btnText) btnText.textContent = 'Sign In';
      return;
    }
    Auth.recordVisit();
    window.location.href = 'dashboard.html';
  }, 600);
}

function handleRegister(e) {
  e.preventDefault();
  const firstName = document.getElementById('reg-firstname')?.value.trim();
  const lastName  = document.getElementById('reg-lastname')?.value.trim();
  const email     = document.getElementById('reg-email')?.value.trim().toLowerCase();
  const grade     = document.getElementById('reg-grade')?.value;
  const province  = document.getElementById('reg-province')?.value;
  const school    = document.getElementById('reg-school')?.value.trim();
  const password  = document.getElementById('reg-password')?.value;
  const errEl     = document.getElementById('register-error');
  const btnText   = document.getElementById('register-btn-text');

  if (errEl) errEl.textContent = '';

  if (!firstName || !lastName || !email || !grade || !province || !school || !password) {
    if (errEl) errEl.textContent = 'Please fill in all required fields.';
    return;
  }

  if (password.length < 6) {
    if (errEl) errEl.textContent = 'Password must be at least 6 characters.';
    return;
  }

  if (btnText) btnText.textContent = 'Creating account...';

  setTimeout(() => {
    const result = Auth.register({ firstName, lastName, email, grade, province, school, password });
    if (!result.ok) {
      if (errEl) errEl.textContent = result.msg;
      if (btnText) btnText.textContent = 'Create Account';
      return;
    }
    Auth.recordVisit();
    window.location.href = 'dashboard.html';
  }, 800);
}

/* ================================
   DASHBOARD LOGIC
   ================================ */
function initDashboard() {
  const user = Auth.getUser();
  if (!user) return;

  // Greeting by time
  const hour = new Date().getHours();
  const greetingEl = document.getElementById('dash-time-greeting');
  if (greetingEl) {
    greetingEl.textContent =
      hour < 12 ? 'Good morning ☀️' :
      hour < 17 ? 'Good afternoon 👋' : 'Good evening 🌙';
  }

  // Name + meta
  const nameEl = document.getElementById('dash-name');
  const metaEl = document.getElementById('dash-meta');
  const avatarEl = document.getElementById('dash-avatar');
  const navAvatarEl = document.getElementById('nav-avatar');

  const initials = ((user.firstName || '?')[0] + (user.lastName || '')[0]).toUpperCase();
  if (nameEl)   nameEl.textContent   = user.firstName + ' ' + user.lastName;
  if (metaEl)   metaEl.textContent   = [user.grade, user.school, user.province].filter(Boolean).join(' · ');
  if (avatarEl) avatarEl.textContent = initials;
  if (navAvatarEl) navAvatarEl.textContent = initials;

  // Stat cards
  const todos    = JSON.parse(localStorage.getItem('sh-todos') || '[]');
  const tasksDone = todos.filter(t => t.done).length;

  // Save tasks done to user profile
  Auth.updateUser({ tasksDone });

  setText('ds-streak',   user.streak || 0);
  setText('ds-tasks',    tasksDone);
  setText('ds-sessions', user.sessionsCompleted || 0);
  setText('ds-days',     user.daysActive || 0);

  // Grade average from saved grades
  const savedGrades = JSON.parse(localStorage.getItem('sh-saved-grades') || '[]');
  if (savedGrades.length > 0) {
    const avg = savedGrades.reduce((a, b) => a + b.pct, 0) / savedGrades.length;
    setText('ds-avg', Math.round(avg) + '%');
    renderDashGrades(savedGrades);
  }

  // To-do preview
  renderDashTodos(todos);

  // Deadlines
  renderDashDeadlines();

  // Activity grid
  renderActivityGrid(user.activityLog || []);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function renderDashGrades(grades) {
  const el = document.getElementById('dash-grades-content');
  if (!el || grades.length === 0) return;
  el.innerHTML = grades.slice(0, 5).map(g => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 24px;border-bottom:1px solid var(--border);">
      <span style="font-size:13px;color:var(--text);">${g.subject || 'Subject'}</span>
      <span style="font-family:var(--font-display);font-size:15px;font-weight:700;color:${g.pct>=70?'var(--green)':g.pct>=50?'#ffb400':'#ff5050'};">${g.pct}%</span>
    </div>
  `).join('');
}

function renderDashTodos(todos) {
  const el = document.getElementById('dash-todos-content');
  if (!el) return;
  const active = todos.filter(t => !t.done).slice(0, 5);
  if (active.length === 0) return;
  el.innerHTML = active.map(t => `
    <div style="display:flex;align-items:center;gap:10px;padding:12px 24px;border-bottom:1px solid var(--border);">
      <div class="todo-priority ${t.priority}" style="width:8px;height:8px;border-radius:50%;flex-shrink:0;background:${t.priority==='high'?'#ff5050':t.priority==='low'?'var(--green)':'#ffb400'}"></div>
      <span style="font-size:13px;color:var(--text);">${t.text}</span>
    </div>
  `).join('');
}

function renderDashDeadlines() {
  const el = document.getElementById('dash-deadlines-content');
  if (!el) return;

  const deadlines = [
    { name: 'NSFAS',           date: '2026-09-30' },
    { name: 'Sasol Bursary',   date: '2026-07-31' },
    { name: 'Allan Gray',      date: '2026-05-15' },
    { name: 'Nedbank',         date: '2026-06-30' },
    { name: 'Absa Bursary',    date: '2026-08-15' },
  ];

  const today = new Date(); today.setHours(0,0,0,0);
  const upcoming = deadlines
    .map(d => ({ ...d, diff: Math.ceil((new Date(d.date) - today) / 86400000) }))
    .filter(d => d.diff > 0)
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 5);

  el.innerHTML = upcoming.map(d => {
    const cls = d.diff <= 14 ? 'urgent' : d.diff <= 45 ? 'soon' : 'ok';
    return `
      <div class="dash-deadline-item">
        <span class="ddi-name">${d.name}</span>
        <span class="ddi-days ${cls}">${d.diff}d</span>
      </div>
    `;
  }).join('');
}

function renderActivityGrid(log) {
  const grid = document.getElementById('activity-grid');
  if (!grid) return;

  // Build last 28 days
  const days = 28;
  const today = new Date(); today.setHours(0,0,0,0);
  const logMap = {};
  log.forEach(e => { logMap[e.date] = e.level || 1; });

  grid.innerHTML = '';
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key   = d.toDateString();
    const level = logMap[key] || 0;
    const box   = document.createElement('div');
    box.className = 'act-box';
    if (level > 0) box.dataset.level = Math.min(level, 3);
    box.title = d.toLocaleDateString('en-ZA', { day:'numeric', month:'short' }) + (level ? ' — Active' : '');
    grid.appendChild(box);
  }
}

/* ================================
   PRINT REPORT
   ================================ */
function printReport() {
  const user = Auth.getUser();
  if (!user) return;

  const todos    = JSON.parse(localStorage.getItem('sh-todos') || '[]');
  const tasksDone = todos.filter(t => t.done).length;

  const report = document.getElementById('print-report');
  if (report) {
    report.style.display = 'block';
    setText('report-date', 'Generated: ' + new Date().toLocaleDateString('en-ZA', { day:'numeric', month:'long', year:'numeric' }));
    setText('report-name', user.firstName + ' ' + user.lastName);
    setText('report-meta', `${user.grade} · ${user.school} · ${user.province}`);
    const statsEl = document.getElementById('report-stats');
    if (statsEl) {
      statsEl.innerHTML = `
        <table style="width:100%;border-collapse:collapse;margin-top:24px;">
          <tr style="border-bottom:2px solid #000;">
            <th style="text-align:left;padding:10px 0;">Metric</th>
            <th style="text-align:right;padding:10px 0;">Value</th>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 0;">Day Streak</td>
            <td style="text-align:right;padding:10px 0;">${user.streak || 0} days</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 0;">Days Active on Platform</td>
            <td style="text-align:right;padding:10px 0;">${user.daysActive || 0} days</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 0;">Tasks Completed</td>
            <td style="text-align:right;padding:10px 0;">${tasksDone}</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 0;">Study Sessions (Pomodoro)</td>
            <td style="text-align:right;padding:10px 0;">${user.sessionsCompleted || 0}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;">Member Since</td>
            <td style="text-align:right;padding:10px 0;">${new Date(user.joinDate).toLocaleDateString('en-ZA', { day:'numeric', month:'long', year:'numeric' })}</td>
          </tr>
        </table>
      `;
    }
  }
  window.print();
  if (report) report.style.display = 'none';
}

/* ================================
   PROFILE PAGE
   ================================ */
function initProfilePage() {
  const user = Auth.getUser();
  if (!user) return;

  const initials = ((user.firstName || '?')[0] + (user.lastName || '')[0]).toUpperCase();

  setText('profile-avatar-big', initials);
  setText('profile-fullname',   user.firstName + ' ' + user.lastName);
  setText('profile-school-label', [user.grade, user.school, user.province].filter(Boolean).join(' · '));
  setText('badge-streak-val',   user.streak || 0);
  setText('badge-since',        new Date(user.joinDate || Date.now()).getFullYear());
  setText('psm-tasks',          user.tasksDone || 0);
  setText('psm-sessions',       user.sessionsCompleted || 0);
  setText('psm-days',           user.daysActive || 0);

  // Pre-fill form
  setVal('pf-firstname', user.firstName || '');
  setVal('pf-lastname',  user.lastName  || '');
  setVal('pf-email',     user.email     || '');
  setVal('pf-grade',     user.grade     || '');
  setVal('pf-province',  user.province  || '');
  setVal('pf-school',    user.school    || '');
  setVal('pf-goals',     user.goals     || '');
  setVal('pf-subjects',  user.subjects  || '');
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

function saveProfile(e) {
  e.preventDefault();
  const updates = {
    firstName: document.getElementById('pf-firstname')?.value.trim(),
    lastName:  document.getElementById('pf-lastname')?.value.trim(),
    grade:     document.getElementById('pf-grade')?.value,
    province:  document.getElementById('pf-province')?.value,
    school:    document.getElementById('pf-school')?.value.trim(),
    goals:     document.getElementById('pf-goals')?.value.trim(),
    subjects:  document.getElementById('pf-subjects')?.value.trim(),
  };
  Auth.updateUser(updates);
  showToast('✅ Profile saved!');
  initProfilePage(); // refresh display
}

function changePassword(e) {
  e.preventDefault();
  const current = document.getElementById('pw-current')?.value;
  const newPw   = document.getElementById('pw-new')?.value;
  const confirm = document.getElementById('pw-confirm')?.value;
  const user    = Auth.getUser();

  if (user.password !== current) { showToast('❌ Current password is wrong'); return; }
  if (newPw.length < 6)          { showToast('❌ New password must be 6+ characters'); return; }
  if (newPw !== confirm)          { showToast('❌ Passwords don\'t match'); return; }

  Auth.updateUser({ password: newPw });
  document.getElementById('pw-current').value = '';
  document.getElementById('pw-new').value     = '';
  document.getElementById('pw-confirm').value = '';
  showToast('✅ Password updated!');
}

/* ================================
   GLOBAL INIT
   ================================ */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';

  // Auth guards
  if (page === 'login.html') {
    Auth.redirectIfLoggedIn();
  }

  if (['dashboard.html', 'profile.html'].includes(page)) {
    Auth.requireAuth();
    Auth.recordVisit();
  }

  // Page-specific init
  if (page === 'dashboard.html') initDashboard();
  if (page === 'profile.html')   initProfilePage();

  // Nav user widget on all pages
  initNavUser();

  // Streak on all pages
  initStreakBanner();

  // Everything else
  revealOnScroll();
  setTimeout(revealOnScroll, 200);
});

/* ================================
   STREAK BANNER (homepage + tools)
   ================================ */
function initStreakBanner() {
  const countEl = document.getElementById('streak-count');
  const msgEl   = document.getElementById('streak-msg');
  if (!countEl) return;

  const user = Auth.getUser();
  const streak = user ? (user.streak || 0) : parseInt(localStorage.getItem('sh-streak') || '0');

  countEl.textContent = streak;

  const msgs = [
    'Keep going — every day counts!',
    'You showed up. That\'s already winning.',
    'Consistency is the secret weapon.',
    'Champions show up every single day.',
    'Your future self is thanking you.',
  ];

  if (streak >= 7 && msgEl)    msgEl.textContent = `🏆 ${streak} days strong! You\'re unstoppable.`;
  else if (streak >= 3 && msgEl) msgEl.textContent = msgs[streak % msgs.length];
  else if (msgEl) msgEl.textContent = 'Visit daily to build your streak!';
}

/* ================================
   SHARED NAV / SCROLL / REVEAL
   ================================ */
const header = document.querySelector('header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });
}

(function() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
})();

function toggleMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const btn = document.getElementById('hamburger');
  if (!nav || !btn) return;
  const open = nav.classList.toggle('open');
  btn.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

function closeMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const btn = document.getElementById('hamburger');
  if (!nav || !btn) return;
  nav.classList.remove('open');
  btn.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileNav(); });

(function() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    bar.style.width = Math.min(window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100, 100) + '%';
  }, { passive: true });
})();

(function() {
  const btn = document.getElementById('back-top');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('visible', window.scrollY > 400), { passive: true });
})();

function revealOnScroll() {
  document.querySelectorAll('.reveal:not(.active)').forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 70) el.classList.add('active');
  });
}
window.addEventListener('scroll', revealOnScroll, { passive: true });

function showToast(msg, duration = 3200) {
  let toast = document.getElementById('toast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; document.body.appendChild(toast); }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

function scrollToSection() {
  const el = document.getElementById('features');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ================================
   QUOTES
   ================================ */
const ALL_QUOTES = [
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "Small steps every day add up to massive results.", author: "Unknown" },
  { text: "You are your only limit.", author: "Unknown" },
  { text: "Don't wish for it. Work for it.", author: "Unknown" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Success is the sum of small efforts repeated daily.", author: "Robert Collier" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Push yourself because no one else is going to do it for you.", author: "Unknown" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Your future is created by what you do today.", author: "Unknown" },
];
let lastQuoteIndex = -1;

function getRandomQuote() {
  let idx;
  do { idx = Math.floor(Math.random() * ALL_QUOTES.length); } while (idx === lastQuoteIndex);
  lastQuoteIndex = idx;
  return ALL_QUOTES[idx];
}

function newQuote() {
  const textEl = document.getElementById('quote-text');
  const authEl = document.getElementById('quote-author');
  if (!textEl) return;
  textEl.style.opacity = '0';
  setTimeout(() => {
    const q = getRandomQuote();
    textEl.textContent = q.text;
    if (authEl) authEl.textContent = '— ' + q.author;
    textEl.style.opacity = '1';
  }, 250);
}

function copyQuote() {
  const textEl = document.getElementById('quote-text');
  if (!textEl) return;
  navigator.clipboard.writeText(textEl.textContent).then(() => showToast('Quote copied! 📋'));
}

function shareQuote() {
  const textEl = document.getElementById('quote-text');
  if (!textEl) return;
  window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent('"' + textEl.textContent + '" — Student Hub'), '_blank');
}

/* ================================
   POMODORO TIMER
   ================================ */
(function() {
  const timerEl  = document.getElementById('timer-time');
  const phaseEl  = document.getElementById('timer-phase');
  const startBtn = document.getElementById('timer-start');
  const resetBtn = document.getElementById('timer-reset');
  const ring     = document.getElementById('timer-ring-fill');
  const modeBtns = document.querySelectorAll('.mode-btn');
  if (!timerEl) return;

  const MODES = {
    focus: { label: 'Focus', mins: 60 },
    short: { label: 'Short Break', mins: 5 },
    long:  { label: 'Long Break', mins: 15 },
  };
  const CIRC = 2 * Math.PI * 70;
  let mode = 'focus', total = MODES.focus.mins * 60, remaining = total, running = false, interval = null;

  function render() {
    const m = String(Math.floor(remaining / 60)).padStart(2, '0');
    const s = String(remaining % 60).padStart(2, '0');
    timerEl.textContent = m + ':' + s;
    if (phaseEl) phaseEl.textContent = MODES[mode].label;
    if (ring) ring.style.strokeDashoffset = CIRC * (1 - remaining / total);
    document.title = running ? m + ':' + s + ' — Student Hub' : 'Student Hub';
  }

  function setMode(m) {
    mode = m; total = MODES[m].mins * 60; remaining = total;
    running = false; clearInterval(interval);
    if (startBtn) startBtn.textContent = 'Start';
    modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === m));
    render();
  }

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      if (running) {
        running = false; clearInterval(interval);
        startBtn.textContent = 'Resume';
      } else {
        running = true; startBtn.textContent = 'Pause';
        interval = setInterval(() => {
          remaining--;
          if (remaining <= 0) {
            clearInterval(interval); running = false;
            startBtn.textContent = 'Start';
            // Track completed sessions
            const user = Auth.getUser();
            if (user && mode === 'focus') Auth.updateUser({ sessionsCompleted: (user.sessionsCompleted || 0) + 1 });
            showToast('⏰ ' + MODES[mode].label + ' complete!');
            if (mode === 'focus') setMode('short');
            return;
          }
          render();
        }, 1000);
      }
      render();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      clearInterval(interval); running = false; remaining = total;
      if (startBtn) startBtn.textContent = 'Start';
      render();
    });
  }

  modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  if (ring) ring.style.strokeDasharray = CIRC;
  render();
})();

/* ================================
   OPPORTUNITIES FILTER + SEARCH
   ================================ */
(function() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const oppCards   = document.querySelectorAll('.opp-card');
  const noResults  = document.getElementById('no-results');
  if (!filterBtns.length || !oppCards.length) return;

  let activeFilter = 'all', activeSearch = '';

  function applyFilters() {
    let visible = 0;
    oppCards.forEach(card => {
      const matchFilter = activeFilter === 'all' || card.dataset.type === activeFilter;
      const searchIn = ((card.dataset.name || '') + ' ' + (card.querySelector('h3')?.textContent || '') + ' ' + (card.querySelector('p')?.textContent || '')).toLowerCase();
      const matchSearch = !activeSearch || searchIn.includes(activeSearch);
      const show = matchFilter && matchSearch;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (noResults) noResults.style.display = visible === 0 ? 'block' : 'none';
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter || 'all';
      applyFilters();
    });
  });

  window.searchOpps = function(val) {
    activeSearch = val.trim().toLowerCase();
    const clearBtn = document.getElementById('search-clear');
    if (clearBtn) clearBtn.style.display = activeSearch ? 'block' : 'none';
    applyFilters();
  };

  window.clearSearch = function() {
    const inp = document.getElementById('opp-search');
    if (inp) inp.value = '';
    activeSearch = '';
    const clearBtn = document.getElementById('search-clear');
    if (clearBtn) clearBtn.style.display = 'none';
    applyFilters();
  };
})();

/* ================================
   BURSARY DEADLINES
   ================================ */
(function() {
  const grid = document.getElementById('deadline-grid');
  if (!grid) return;
  const deadlines = [
    { name: 'NSFAS',             date: '2026-09-30' },
    { name: 'Sasol Bursary',     date: '2026-07-31' },
    { name: 'Allan Gray',        date: '2026-05-15' },
    { name: 'Nedbank',           date: '2026-06-30' },
    { name: 'Absa Bursary',      date: '2026-08-15' },
    { name: 'UCT Application',   date: '2026-09-30' },
    { name: 'Wits Application',  date: '2026-09-30' },
    { name: 'Eskom Learnership', date: '2026-04-30' },
  ];
  const today = new Date(); today.setHours(0,0,0,0);
  deadlines.forEach(d => {
    const deadline = new Date(d.date);
    const diff = Math.ceil((deadline - today) / 86400000);
    if (diff < 0) return;
    const urgency = diff <= 14 ? 'urgent' : diff <= 45 ? 'soon' : 'ok';
    const card = document.createElement('div');
    card.className = 'deadline-card ' + urgency;
    card.innerHTML = `
      <div class="deadline-name">${d.name}</div>
      <div class="deadline-date">${deadline.toLocaleDateString('en-ZA', { day:'numeric', month:'short', year:'numeric' })}</div>
      <div class="deadline-countdown">${diff}</div>
      <div class="deadline-unit">Days Left</div>
    `;
    grid.appendChild(card);
  });
})();

/* ================================
   TOOL TABS
   ================================ */
function switchTab(id, btn) {
  document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tool-tab').forEach(b => b.classList.remove('active'));
  const panel = document.getElementById('tab-' + id);
  if (panel) panel.classList.add('active');
  if (btn) btn.classList.add('active');
}

/* ================================
   GRADE CALCULATOR
   ================================ */
function addGradeRow() {
  const container = document.getElementById('grade-rows');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'grade-row';
  row.innerHTML = `
    <input type="text"   class="grade-subject" placeholder="Subject / Assessment">
    <input type="number" class="grade-mark"    placeholder="Mark (%)"   min="0" max="100">
    <input type="number" class="grade-weight"  placeholder="Weight (%)" min="0" max="100">
    <button class="grade-remove-btn" onclick="removeGradeRow(this)" title="Remove">✕</button>
  `;
  container.appendChild(row);
}

function removeGradeRow(btn) {
  if (document.querySelectorAll('.grade-row').length <= 1) { showToast('Need at least one row'); return; }
  btn.closest('.grade-row').remove();
}

function calculateGrades() {
  const marks = document.querySelectorAll('.grade-mark');
  const weights = document.querySelectorAll('.grade-weight');
  const subjects = document.querySelectorAll('.grade-subject');
  let totalWeight = 0, weightedSum = 0;
  const savedGrades = [];

  for (let i = 0; i < marks.length; i++) {
    const m = parseFloat(marks[i].value);
    const w = parseFloat(weights[i].value);
    const s = subjects[i]?.value.trim() || 'Subject';
    if (isNaN(m) || isNaN(w)) continue;
    weightedSum += m * w;
    totalWeight += w;
    savedGrades.push({ subject: s, mark: m, weight: w, pct: m });
  }

  if (totalWeight === 0) { showToast('Please enter at least one mark and weight'); return; }

  const avg = weightedSum / totalWeight;
  const pct = Math.round(avg * 10) / 10;

  let symbol = '';
  if (pct >= 80)      symbol = 'A — Distinction';
  else if (pct >= 70) symbol = 'B — Merit';
  else if (pct >= 60) symbol = 'C — Proficient';
  else if (pct >= 50) symbol = 'D — Adequate';
  else if (pct >= 40) symbol = 'E — Elementary';
  else                symbol = 'F — Not Achieved';

  const result = document.getElementById('grade-result');
  const pctEl  = document.getElementById('grade-pct');
  const symEl  = document.getElementById('grade-symbol');
  const barEl  = document.getElementById('grade-bar');

  if (!result) return;
  result.style.display = 'block';
  pctEl.textContent = pct + '%';
  symEl.textContent = symbol;
  setTimeout(() => { if (barEl) barEl.style.width = Math.min(pct, 100) + '%'; }, 50);

  const color = pct >= 70 ? 'var(--green)' : pct >= 50 ? '#ffb400' : '#ff5050';
  pctEl.style.color = color;
  if (barEl) barEl.style.background = color;

  // Save grades to localStorage for dashboard
  localStorage.setItem('sh-saved-grades', JSON.stringify(savedGrades));
}

/* ================================
   STUDY PLANNER
   ================================ */
function addPlanRow() {
  const container = document.getElementById('planner-subjects');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'planner-row';
  row.innerHTML = `
    <input type="text"   class="plan-subject" placeholder="Subject name">
    <input type="date"   class="plan-date">
    <input type="number" class="plan-hours" placeholder="Hours/day" min="1" max="12">
    <button class="grade-remove-btn" onclick="removePlanRow(this)" title="Remove">✕</button>
  `;
  container.appendChild(row);
}

function removePlanRow(btn) {
  if (document.querySelectorAll('.planner-row').length <= 1) { showToast('Need at least one subject'); return; }
  btn.closest('.planner-row').remove();
}

function generatePlan() {
  const subjects = document.querySelectorAll('.plan-subject');
  const dates    = document.querySelectorAll('.plan-date');
  const hours    = document.querySelectorAll('.plan-hours');
  const output   = document.getElementById('plan-output');
  if (!output) return;

  const items = [];
  for (let i = 0; i < subjects.length; i++) {
    const s = subjects[i].value.trim();
    const d = dates[i].value;
    const h = parseInt(hours[i].value) || 2;
    if (!s || !d) continue;
    items.push({ subject: s, deadline: new Date(d), hoursPerDay: h });
  }

  if (items.length === 0) { showToast('Please fill in at least one subject with a date'); return; }

  const today = new Date(); today.setHours(0,0,0,0);
  const days  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const schedule = [];

  for (let d = 0; d < 14; d++) {
    const day = new Date(today);
    day.setDate(today.getDate() + d);
    const dayItems = items.filter(item => day <= item.deadline).map(item => `${item.subject} — ${item.hoursPerDay}h`);
    if (dayItems.length > 0) {
      schedule.push({
        label: (d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : days[day.getDay()]) +
               ` (${day.toLocaleDateString('en-ZA', { day:'numeric', month:'short' })})`,
        items: dayItems,
      });
    }
    if (schedule.length >= 7) break;
  }

  if (schedule.length === 0) { output.innerHTML = '<p style="color:var(--muted);padding:16px 0;">All deadlines have passed.</p>'; return; }

  output.innerHTML = `<div class="plan-week">${schedule.map(day => `
    <div class="plan-day">
      <div class="plan-day-title">${day.label}</div>
      <div class="plan-day-items">${day.items.map(i => `<div class="plan-item">${i}</div>`).join('')}</div>
    </div>`).join('')}</div>`;
  showToast('📅 Study plan generated!');
}

/* ================================
   TO-DO LIST
   ================================ */
let todos = JSON.parse(localStorage.getItem('sh-todos') || '[]');
let todoFilter = 'all';

function saveTodos() { localStorage.setItem('sh-todos', JSON.stringify(todos)); }

function renderTodos() {
  const list    = document.getElementById('todo-list');
  const countEl = document.getElementById('todo-count');
  if (!list) return;

  const filtered = todos.filter(t =>
    todoFilter === 'all' ? true : todoFilter === 'active' ? !t.done : t.done
  );

  list.innerHTML = filtered.length
    ? filtered.map(t => {
        const i = todos.indexOf(t);
        return `<li class="todo-item ${t.done ? 'done' : ''}" data-index="${i}">
          <button class="todo-check" onclick="toggleTodo(${i})">${t.done ? '✓' : ''}</button>
          <div class="todo-priority ${t.priority}"></div>
          <span class="todo-text">${t.text}</span>
          <button class="todo-delete" onclick="deleteTodo(${i})">🗑</button>
        </li>`;
      }).join('')
    : '<li style="padding:16px 0;color:var(--muted);font-size:14px;">No tasks here yet.</li>';

  const active = todos.filter(t => !t.done).length;
  if (countEl) countEl.textContent = active + ' task' + (active !== 1 ? 's' : '') + ' remaining';

  // Update dashboard tasks done count
  const done = todos.filter(t => t.done).length;
  Auth.updateUser({ tasksDone: done });
}

function addTodo() {
  const input    = document.getElementById('todo-input');
  const priority = document.getElementById('todo-priority');
  if (!input) return;
  const text = input.value.trim();
  if (!text) { showToast('Please enter a task'); return; }
  todos.unshift({ text, priority: priority?.value || 'med', done: false, id: Date.now() });
  saveTodos(); renderTodos(); input.value = '';
  showToast('Task added ✅');
}

function toggleTodo(i) { todos[i].done = !todos[i].done; saveTodos(); renderTodos(); }
function deleteTodo(i) { todos.splice(i, 1); saveTodos(); renderTodos(); }
function clearDone()   { todos = todos.filter(t => !t.done); saveTodos(); renderTodos(); showToast('Completed tasks cleared'); }

function filterTodos(filter, btn) {
  todoFilter = filter;
  document.querySelectorAll('.todo-filters .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderTodos();
}

document.addEventListener('DOMContentLoaded', renderTodos);

/* ================================
   CONTACT FORM
   ================================ */
function submitForm(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }
  setTimeout(() => {
    if (btn) { btn.textContent = 'Send Message ✉️'; btn.disabled = false; }
    e.target.reset();
    showToast('✅ Message sent! We\'ll be in touch soon.');
  }, 1200);
}

/* ================================
   PHASE 2 — CAPS CURRICULUM
   ================================ */

/* Subject tab switching */
function selectSubject(id, btn) {
  document.querySelectorAll('.caps-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.subj-tab').forEach(b => b.classList.remove('active'));
  const panel = document.getElementById('panel-' + id);
  if (panel) panel.classList.add('active');
  if (btn) btn.classList.add('active');
  // Re-apply grade filter
  const activeGradeBtn = document.querySelector('.grade-btn.active');
  if (activeGradeBtn) applyGradeFilter(activeGradeBtn.dataset.grade);
}

/* Grade filter */
function selectGrade(grade, btn) {
  document.querySelectorAll('.grade-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  applyGradeFilter(grade);
}

function applyGradeFilter(grade) {
  document.querySelectorAll('.caps-grade-block').forEach(block => {
    if (grade === 'all') {
      block.classList.remove('hidden');
      return;
    }
    const grades = (block.dataset.grades || '').split(',').map(g => g.trim());
    block.classList.toggle('hidden', !grades.includes(grade));
  });
}

/* Tag CAPS badge on resources page */
(function() {
  if (!document.querySelector('.opp-card') && !document.querySelector('.caps-panel')) return;
  // Add CAPS badge to study page resources if applicable
})();

/* ================================
   PHASE 3 — TEACHER PORTAL
   ================================ */
const TeacherAuth = {
  getTeachers() { return JSON.parse(localStorage.getItem('sh-teachers') || '{}'); },
  saveTeachers(t) { localStorage.setItem('sh-teachers', JSON.stringify(t)); },
  getCurrent() {
    const email = localStorage.getItem('sh-teacher-current');
    if (!email) return null;
    return this.getTeachers()[email] || null;
  },
  register(data) {
    const teachers = this.getTeachers();
    if (teachers[data.email]) return { ok: false, msg: 'An account with this email already exists.' };
    const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    teachers[data.email] = { ...data, joinCode, learners: [], joinDate: new Date().toISOString() };
    this.saveTeachers(teachers);
    localStorage.setItem('sh-teacher-current', data.email);
    // Update global school count
    const count = parseInt(localStorage.getItem('sh-school-count') || '0') + 1;
    localStorage.setItem('sh-school-count', count);
    return { ok: true };
  },
  login(email, password) {
    const t = this.getTeachers()[email];
    if (!t) return { ok: false, msg: 'No account found with this email.' };
    if (t.password !== password) return { ok: false, msg: 'Incorrect password.' };
    localStorage.setItem('sh-teacher-current', email);
    return { ok: true };
  },
  logout() {
    localStorage.removeItem('sh-teacher-current');
    window.location.reload();
  }
};

function showTeacherTab(tab) {
  document.querySelectorAll('.teacher-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.teacher-tab').forEach(b => b.classList.remove('active'));
  const panel = document.getElementById('tp-' + tab);
  const btn   = document.getElementById('tt-' + tab);
  if (panel) panel.classList.add('active');
  if (btn)   btn.classList.add('active');
}

function handleTeacherRegister(e) {
  e.preventDefault();
  const data = {
    firstName: document.getElementById('tr-firstname')?.value.trim(),
    lastName:  document.getElementById('tr-lastname')?.value.trim(),
    email:     document.getElementById('tr-email')?.value.trim().toLowerCase(),
    school:    document.getElementById('tr-school')?.value.trim(),
    province:  document.getElementById('tr-province')?.value,
    subjects:  document.getElementById('tr-subjects')?.value.trim(),
    grades:    document.getElementById('tr-grades')?.value.trim(),
    emis:      document.getElementById('tr-emis')?.value.trim(),
    password:  document.getElementById('tr-password')?.value,
  };
  const errEl = document.getElementById('tr-error');
  if (errEl) errEl.textContent = '';
  if (!data.firstName || !data.email || !data.school || !data.province || !data.password) {
    if (errEl) errEl.textContent = 'Please fill in all required fields.';
    return;
  }
  const result = TeacherAuth.register(data);
  if (!result.ok) { if (errEl) errEl.textContent = result.msg; return; }
  showToast('✅ School registered! Welcome to Student Hub.');
  setTimeout(() => initTeacherDashboard(), 500);
}

function handleTeacherLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('tl-email')?.value.trim().toLowerCase();
  const password = document.getElementById('tl-password')?.value;
  const errEl    = document.getElementById('tl-error');
  if (errEl) errEl.textContent = '';
  const result = TeacherAuth.login(email, password);
  if (!result.ok) { if (errEl) errEl.textContent = result.msg; return; }
  showToast('✅ Welcome back!');
  setTimeout(() => initTeacherDashboard(), 400);
}

function teacherLogout() { TeacherAuth.logout(); }

function initTeacherDashboard() {
  const teacher = TeacherAuth.getCurrent();
  if (!teacher) return;

  const authSection  = document.getElementById('teacher-auth-section');
  const dashSection  = document.getElementById('teacher-dashboard-section');
  if (authSection) authSection.style.display = 'none';
  if (dashSection) dashSection.style.display = 'block';

  // Welcome
  const el = id => document.getElementById(id);
  if (el('td-welcome'))     el('td-welcome').textContent     = 'Welcome, ' + teacher.firstName + ' ' + teacher.lastName;
  if (el('td-school-info')) el('td-school-info').textContent = teacher.school + ' · ' + teacher.province + ' · Subjects: ' + teacher.subjects;
  if (el('td-join-code'))   el('td-join-code').textContent   = teacher.joinCode;

  // Get learners who have joined this class
  const allUsers    = Auth.getUsers();
  const classLearners = Object.values(allUsers).filter(u => u.joinCode === teacher.joinCode);

  const today = new Date().toDateString();
  const activeToday = classLearners.filter(u => u.lastVisit === today).length;
  const avgStreak   = classLearners.length ? Math.round(classLearners.reduce((a, u) => a + (u.streak || 0), 0) / classLearners.length) : 0;
  const avgTasks    = classLearners.length ? Math.round(classLearners.reduce((a, u) => a + (u.tasksDone || 0), 0) / classLearners.length) : 0;

  if (el('td-learner-count')) el('td-learner-count').textContent = classLearners.length;
  if (el('td-active-count'))  el('td-active-count').textContent  = activeToday;
  if (el('td-avg-streak'))    el('td-avg-streak').textContent    = avgStreak;
  if (el('td-avg-tasks'))     el('td-avg-tasks').textContent     = avgTasks;

  // Update global stats
  const schoolCount   = parseInt(localStorage.getItem('sh-school-count')   || '1');
  const teacherCount  = Object.keys(TeacherAuth.getTeachers()).length;
  const learnerCount  = Object.keys(allUsers).length;
  if (el('th-schools'))  el('th-schools').textContent  = schoolCount;
  if (el('th-teachers')) el('th-teachers').textContent = teacherCount;
  if (el('th-learners')) el('th-learners').textContent = learnerCount;

  // Render table
  renderLearnerTable(classLearners);
}

function renderLearnerTable(learners) {
  const tbody    = document.getElementById('learner-tbody');
  const noEl     = document.getElementById('no-learners');
  if (!tbody) return;

  if (learners.length === 0) {
    tbody.innerHTML = '';
    if (noEl) noEl.style.display = 'block';
    return;
  }
  if (noEl) noEl.style.display = 'none';

  const today = new Date().toDateString();
  tbody.innerHTML = learners.map(u => {
    const isActive = u.lastVisit === today;
    const lastSeen = u.lastVisit ? new Date(u.lastVisit).toLocaleDateString('en-ZA', { day:'numeric', month:'short' }) : 'Never';
    return `
      <tr>
        <td><div class="learner-name">${u.firstName} ${u.lastName}</div><div class="learner-school">${u.school || '—'}</div></td>
        <td>${u.grade || '—'}</td>
        <td>${u.streak || 0}🔥</td>
        <td>${u.tasksDone || 0}</td>
        <td>${u.daysActive || 0}</td>
        <td>${lastSeen}</td>
        <td><span class="status-badge ${isActive ? 'status-active' : 'status-inactive'}">${isActive ? 'Active' : 'Inactive'}</span></td>
      </tr>
    `;
  }).join('');
}

function filterLearners(val) {
  const rows = document.querySelectorAll('#learner-tbody tr');
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(val.toLowerCase()) ? '' : 'none';
  });
}

function copyJoinCode() {
  const teacher = TeacherAuth.getCurrent();
  if (!teacher) return;
  navigator.clipboard.writeText(teacher.joinCode)
    .then(() => showToast('Join code copied: ' + teacher.joinCode))
    .catch(() => showToast('Join code: ' + teacher.joinCode));
}

function generateClassReport() {
  const teacher = TeacherAuth.getCurrent();
  if (!teacher) return;

  const allUsers     = Auth.getUsers();
  const classLearners = Object.values(allUsers).filter(u => u.joinCode === teacher.joinCode);

  const report = document.getElementById('class-print-report');
  if (report) {
    report.style.display = 'block';
    const dateEl    = document.getElementById('cr-date');
    const teacherEl = document.getElementById('cr-teacher');
    const schoolEl  = document.getElementById('cr-school');
    const content   = document.getElementById('cr-content');
    if (dateEl)    dateEl.textContent    = 'Generated: ' + new Date().toLocaleDateString('en-ZA', { day:'numeric', month:'long', year:'numeric' });
    if (teacherEl) teacherEl.textContent = teacher.firstName + ' ' + teacher.lastName;
    if (schoolEl)  schoolEl.textContent  = teacher.school + ' · ' + teacher.grades + ' · ' + teacher.subjects;
    if (content) {
      content.innerHTML = classLearners.length
        ? `<table style="width:100%;border-collapse:collapse;margin-top:20px;">
            <tr style="border-bottom:2px solid #000;">
              <th style="text-align:left;padding:8px 0;">Learner</th>
              <th style="text-align:left;padding:8px 0;">Grade</th>
              <th style="text-align:right;padding:8px 0;">Streak</th>
              <th style="text-align:right;padding:8px 0;">Tasks Done</th>
              <th style="text-align:right;padding:8px 0;">Days Active</th>
            </tr>
            ${classLearners.map(u => `
              <tr style="border-bottom:1px solid #eee;">
                <td style="padding:8px 0;">${u.firstName} ${u.lastName}</td>
                <td style="padding:8px 0;">${u.grade || '—'}</td>
                <td style="text-align:right;padding:8px 0;">${u.streak || 0}</td>
                <td style="text-align:right;padding:8px 0;">${u.tasksDone || 0}</td>
                <td style="text-align:right;padding:8px 0;">${u.daysActive || 0}</td>
              </tr>
            `).join('')}
          </table>`
        : '<p style="margin-top:20px;color:#666;">No learners registered in this class yet.</p>';
    }
  }
  window.print();
  if (report) report.style.display = 'none';
}

/* ================================
   JOIN CLASS (student side)
   ================================ */
function joinClass(code) {
  if (!code) return;
  const teachers = TeacherAuth.getTeachers();
  const teacher  = Object.values(teachers).find(t => t.joinCode === code.toUpperCase());
  if (!teacher) { showToast('❌ Invalid join code. Please check with your teacher.'); return; }
  Auth.updateUser({ joinCode: code.toUpperCase(), schoolLinked: teacher.school });
  showToast('✅ Joined ' + teacher.firstName + '\'s class at ' + teacher.school + '!');
}

/* Init teacher portal page */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();
  if (page === 'teacher-portal.html') {
    const teacher = TeacherAuth.getCurrent();
    if (teacher) initTeacherDashboard();

    // Update public stats
    const schoolCount  = parseInt(localStorage.getItem('sh-school-count') || '0');
    const teacherCount = Object.keys(TeacherAuth.getTeachers()).length;
    const learnerCount = Object.keys(Auth.getUsers()).length;
    const el = id => document.getElementById(id);
    if (el('th-schools'))  el('th-schools').textContent  = schoolCount;
    if (el('th-teachers')) el('th-teachers').textContent = teacherCount;
    if (el('th-learners')) el('th-learners').textContent = learnerCount;
  }
});

/* ================================
   PHASE 4 — PWA / SERVICE WORKER
   ================================ */
(function() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js')
        .then(reg => console.log('SW registered:', reg.scope))
        .catch(err => console.log('SW registration failed:', err));
    });
  }

  // PWA install prompt
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install banner after 30 seconds if not dismissed
    setTimeout(() => {
      if (!deferredPrompt) return;
      if (localStorage.getItem('sh-pwa-dismissed')) return;
      showPWABanner();
    }, 30000);
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    removePWABanner();
    showToast('✅ Student Hub installed! Find it on your home screen.');
  });

  window.installPWA = function() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(result => {
      deferredPrompt = null;
      removePWABanner();
    });
  };

  window.dismissPWABanner = function() {
    localStorage.setItem('sh-pwa-dismissed', '1');
    removePWABanner();
  };
})();

function showPWABanner() {
  if (document.getElementById('pwa-banner')) return;
  const banner = document.createElement('div');
  banner.id = 'pwa-banner';
  banner.className = 'pwa-banner';
  banner.innerHTML = `
    <span style="font-size:28px;">📱</span>
    <div class="pwa-banner-text">
      <strong>Install Student Hub</strong>
      <span>Add to your home screen — works offline!</span>
    </div>
    <div class="pwa-banner-actions">
      <button class="btn btn-primary" style="font-size:12px;padding:8px 14px;" onclick="installPWA()">Install</button>
      <button class="btn btn-outline" style="font-size:12px;padding:8px 12px;" onclick="dismissPWABanner()">✕</button>
    </div>
  `;
  document.body.appendChild(banner);
}

function removePWABanner() {
  const b = document.getElementById('pwa-banner');
  if (b) b.remove();
}

/* ================================
   IMPACT DASHBOARD
   ================================ */
function initImpactDashboard() {
  const users    = Auth.getUsers();
  const teachers = JSON.parse(localStorage.getItem('sh-teachers') || '{}');
  const userArr  = Object.values(users);

  const totalStudents  = userArr.length;
  const totalTeachers  = Object.keys(teachers).length;
  const totalSchools   = parseInt(localStorage.getItem('sh-school-count') || '0');
  const totalSessions  = userArr.reduce((a, u) => a + (u.sessionsCompleted || 0), 0);
  const totalTasks     = userArr.reduce((a, u) => a + (u.tasksDone || 0), 0);
  const totalReports   = parseInt(localStorage.getItem('sh-reports-generated') || '0');

  animateCounter('imp-students', totalStudents);
  animateCounter('imp-schools',  totalSchools);
  animateCounter('imp-sessions', totalSessions);
  animateCounter('imp-tasks',    totalTasks);
  animateCounter('imp-teachers', totalTeachers);
  animateCounter('imp-reports',  totalReports);

  // Province breakdown
  const provinces = ['Gauteng','Western Cape','KwaZulu-Natal','Eastern Cape','Limpopo','Mpumalanga','North West','Free State','Northern Cape'];
  const provCounts = {};
  provinces.forEach(p => provCounts[p] = 0);
  userArr.forEach(u => { if (u.province && provCounts[u.province] !== undefined) provCounts[u.province]++; });
  const maxProv = Math.max(...Object.values(provCounts), 1);

  const provGrid = document.getElementById('province-grid');
  if (provGrid) {
    provGrid.innerHTML = provinces.map(p => `
      <div class="province-card">
        <div class="province-name">${p}</div>
        <div class="province-bar-wrap">
          <div class="province-bar" style="width:${(provCounts[p]/maxProv)*100}%"></div>
        </div>
        <div class="province-count">${provCounts[p]} student${provCounts[p] !== 1 ? 's' : ''}</div>
      </div>
    `).join('');
  }

  // Grade breakdown
  const grades = ['Grade 8','Grade 9','Grade 10','Grade 11','Grade 12'];
  const gradeCounts = {};
  grades.forEach(g => gradeCounts[g] = 0);
  userArr.forEach(u => { if (u.grade && gradeCounts[u.grade] !== undefined) gradeCounts[u.grade]++; });
  const maxGrade = Math.max(...Object.values(gradeCounts), 1);

  const gradeChart = document.getElementById('grade-chart');
  if (gradeChart) {
    gradeChart.innerHTML = grades.map(g => `
      <div class="gbc-row">
        <div class="gbc-label">${g}</div>
        <div class="gbc-bar-wrap">
          <div class="gbc-bar" style="width:${Math.max((gradeCounts[g]/maxGrade)*100, 2)}%">
            ${gradeCounts[g] > 0 ? `<span class="gbc-count">${gradeCounts[g]}</span>` : ''}
          </div>
        </div>
      </div>
    `).join('');
  }

  // School leaderboard
  const schoolMap = {};
  userArr.forEach(u => {
    const key = u.school || 'Unknown School';
    if (!schoolMap[key]) schoolMap[key] = { name: key, province: u.province || '—', learners: 0, totalStreak: 0, totalTasks: 0 };
    schoolMap[key].learners++;
    schoolMap[key].totalStreak += (u.streak || 0);
    schoolMap[key].totalTasks  += (u.tasksDone || 0);
  });

  const leaderboard = Object.values(schoolMap)
    .map(s => ({ ...s, avgStreak: s.learners ? Math.round(s.totalStreak / s.learners) : 0, score: s.learners * 10 + s.totalStreak * 2 + s.totalTasks }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const lbList = document.getElementById('leaderboard-list');
  if (lbList) {
    if (leaderboard.length === 0) {
      lbList.innerHTML = '<div class="dash-empty" style="padding:40px;">No schools registered yet. Be the first!</div>';
    } else {
      lbList.innerHTML = leaderboard.map((s, i) => {
        const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
        const medal     = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';
        return `
          <div class="leaderboard-row">
            <div class="lb-rank ${rankClass}">${medal || i+1}</div>
            <div><div class="lb-school-name">${s.name}</div><div class="lb-school-sub">${s.learners} learner${s.learners!==1?'s':''}</div></div>
            <div style="font-size:13px;color:var(--muted);">${s.province}</div>
            <div style="font-size:13px;color:var(--text);">${s.learners}</div>
            <div style="font-size:13px;color:var(--text);">${s.avgStreak}🔥</div>
            <div class="lb-score">${s.score}</div>
          </div>
        `;
      }).join('');
    }
  }
}

function animateCounter(id, target) {
  const el = document.getElementById(id);
  if (!el || target === 0) { if(el) el.textContent = '0'; return; }
  const duration = 1500;
  const start = performance.now();
  function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.floor(ease * target).toLocaleString();
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = target.toLocaleString();
  }
  requestAnimationFrame(tick);
}

function generateImpactReport() {
  localStorage.setItem('sh-reports-generated', (parseInt(localStorage.getItem('sh-reports-generated')||'0')+1).toString());
  showToast('📄 Generating impact report...');
  setTimeout(() => window.print(), 500);
}

/* ================================
   EXAM COUNTDOWN
   ================================ */
function initExamCountdown() {
  const container = document.getElementById('ecb-timers');
  if (!container) return;

  // NSC 2026 exam dates
  const examStart = new Date('2026-10-19');
  const today = new Date(); today.setHours(0,0,0,0);
  const diff  = Math.ceil((examStart - today) / 86400000);

  if (diff <= 0) { container.innerHTML = '<div class="ecb-item"><div class="ecb-num" style="color:#ff5050;">Exams in progress!</div></div>'; return; }

  const months = Math.floor(diff / 30);
  const weeks  = Math.floor((diff % 30) / 7);
  const days   = diff % 7;

  container.innerHTML = `
    <div class="ecb-item"><div class="ecb-num">${diff}</div><div class="ecb-label">Total Days</div></div>
    <div class="ecb-item"><div class="ecb-num">${months}</div><div class="ecb-label">Months</div></div>
    <div class="ecb-item"><div class="ecb-num">${weeks}</div><div class="ecb-label">Weeks</div></div>
    <div class="ecb-item"><div class="ecb-num">${days}</div><div class="ecb-label">Days</div></div>
  `;
}

/* ================================
   APS CALCULATOR
   ================================ */
const APS_TABLE = [
  { min:80, pts:7 }, { min:70, pts:6 }, { min:60, pts:5 },
  { min:50, pts:4 }, { min:40, pts:3 }, { min:30, pts:2 }, { min:0, pts:1 }
];

function markToAPS(mark) {
  for (const row of APS_TABLE) if (mark >= row.min) return row.pts;
  return 1;
}

const UNIVERSITIES = [
  { name:'University of Cape Town', abbr:'UCT', province:'western-cape', location:'Cape Town, Western Cape', minAPS:36, faculties:['Law','Medicine','Engineering','Commerce','Humanities'], url:'https://www.uct.ac.za', appDate:'30 Sep 2026' },
  { name:'University of the Witwatersrand', abbr:'Wits', province:'gauteng', location:'Johannesburg, Gauteng', minAPS:35, faculties:['Medicine','Engineering','Law','Business','Science'], url:'https://www.wits.ac.za', appDate:'30 Sep 2026' },
  { name:'Stellenbosch University', abbr:'SU', province:'western-cape', location:'Stellenbosch, Western Cape', minAPS:32, faculties:['Agriculture','Medicine','Engineering','Law','Arts'], url:'https://www.sun.ac.za', appDate:'30 Jun 2026' },
  { name:'University of Pretoria', abbr:'UP', province:'gauteng', location:'Pretoria, Gauteng', minAPS:30, faculties:['Engineering','Veterinary','Medicine','Law','IT'], url:'https://www.up.ac.za', appDate:'30 Jun 2026' },
  { name:'University of Johannesburg', abbr:'UJ', province:'gauteng', location:'Johannesburg, Gauteng', minAPS:27, faculties:['Engineering','Business','Education','Health','Humanities'], url:'https://www.uj.ac.za', appDate:'30 Sep 2026' },
  { name:'University of KwaZulu-Natal', abbr:'UKZN', province:'kwazulu-natal', location:'Durban, KwaZulu-Natal', minAPS:27, faculties:['Medicine','Law','Education','Engineering','Science'], url:'https://www.ukzn.ac.za', appDate:'30 Sep 2026' },
  { name:'Rhodes University', abbr:'RU', province:'other', location:'Makhanda, Eastern Cape', minAPS:28, faculties:['Pharmacy','Law','Journalism','Science','Humanities'], url:'https://www.ru.ac.za', appDate:'30 Sep 2026' },
  { name:'University of the Free State', abbr:'UFS', province:'other', location:'Bloemfontein, Free State', minAPS:26, faculties:['Medicine','Law','Agriculture','Education','Theology'], url:'https://www.ufs.ac.za', appDate:'30 Sep 2026' },
  { name:'UNISA', abbr:'UNISA', province:'other', location:'Nationwide (Distance)', minAPS:0, faculties:['All Faculties','Distance Learning'], url:'https://www.unisa.ac.za', appDate:'Ongoing' },
  { name:'TVET Colleges', abbr:'TVET', province:'other', location:'Nationwide', minAPS:0, faculties:['Engineering','Business','IT','Hospitality','Agriculture'], url:'https://www.dhet.gov.za', appDate:'Ongoing' },
];

function addApsRow() {
  const c = document.getElementById('aps-subjects');
  if (!c) return;
  const row = document.createElement('div');
  row.className = 'aps-subject-row';
  row.innerHTML = `<input type="text" class="aps-subj-name" placeholder="Subject name"><input type="number" class="aps-subj-mark" placeholder="%" min="0" max="100"><button class="grade-remove-btn" onclick="removeApsRow(this)">✕</button>`;
  c.appendChild(row);
}

function removeApsRow(btn) {
  const rows = document.querySelectorAll('.aps-subject-row');
  if (rows.length <= 1) { showToast('Need at least one subject'); return; }
  btn.closest('.aps-subject-row').remove();
}

function calculateAPS() {
  const langMark  = parseFloat(document.getElementById('aps-lang')?.value) || 0;
  const mathsMark = parseFloat(document.getElementById('aps-maths')?.value) || 0;
  const mathsType = document.getElementById('aps-maths-type')?.value;

  let totalAPS = markToAPS(langMark) + markToAPS(mathsMark);
  const marks = [langMark, mathsMark];

  document.querySelectorAll('.aps-subject-row').forEach(row => {
    const mark = parseFloat(row.querySelector('.aps-subj-mark')?.value) || 0;
    if (mark > 0) { totalAPS += markToAPS(mark); marks.push(mark); }
  });

  // Take best 6 subjects (exclude LO from APS total in most unis)
  const result = document.getElementById('aps-result');
  const scoreEl = document.getElementById('aps-score');
  const qualsEl = document.getElementById('aps-qualifiers');
  if (!result) return;

  result.style.display = 'block';
  scoreEl.textContent = totalAPS;

  const qualHtml = UNIVERSITIES.map(u => {
    const qualifies = totalAPS >= u.minAPS;
    return `
      <div class="aps-qualifier">
        <div><div class="aps-qual-name">${u.abbr} — ${u.name}</div><div class="aps-qual-req">Min APS: ${u.minAPS || 'None'} · Apply by: ${u.appDate}</div></div>
        <span class="aps-qual-status ${qualifies ? 'aps-qual-yes' : 'aps-qual-no'}">${qualifies ? '✓ Qualifies' : '✗ Below'}</span>
      </div>
    `;
  }).join('');
  qualsEl.innerHTML = qualHtml;

  const color = totalAPS >= 30 ? 'var(--green)' : totalAPS >= 20 ? '#ffb400' : '#ff5050';
  scoreEl.style.color = color;
  showToast(`Your APS: ${totalAPS} points`);
}

function initUniversityGrid() {
  const grid = document.getElementById('uni-grid');
  if (!grid) return;
  grid.innerHTML = UNIVERSITIES.map(u => `
    <div class="uni-card" data-uprov="${u.province}">
      <div class="uni-name">${u.name}</div>
      <div class="uni-abbr">${u.abbr}</div>
      <div class="uni-location">📍 ${u.location}</div>
      <div class="uni-aps">Min APS: <strong>${u.minAPS || 'None (Open)'}</strong> · Apply by: ${u.appDate}</div>
      <div class="uni-faculties">${u.faculties.map(f => `<span class="uni-faculty-tag">${f}</span>`).join('')}</div>
      <a href="${u.url}" target="_blank" class="btn btn-outline" style="font-size:12px;padding:8px 16px;width:100%;justify-content:center;">Visit Website →</a>
    </div>
  `).join('');
}

function filterUniversities(filter, btn) {
  document.querySelectorAll('[data-ufilter]').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.querySelectorAll('.uni-card').forEach(c => {
    c.classList.toggle('hidden', filter !== 'all' && c.dataset.uprov !== filter);
  });
}

/* ================================
   CAREER EXPLORER
   ================================ */
const CAREERS = [
  { title:'Medical Doctor', field:'Health Sciences', desc:'Diagnose and treat patients. Requires a medical degree (MBChB). High-paying and fulfilling career with significant social impact in South Africa.', subjects:['Mathematics','Physical Sciences','Life Sciences'], minSubjects:3 },
  { title:'Civil Engineer', field:'Engineering', desc:'Design and build infrastructure — roads, bridges, water systems, and buildings. One of the most in-demand professions in South Africa.', subjects:['Mathematics','Physical Sciences'], minSubjects:2 },
  { title:'Software Developer', field:'Information Technology', desc:'Build apps, websites, and systems. One of the fastest-growing careers globally. Mathematics and logical thinking are key.', subjects:['Mathematics','Physical Sciences'], minSubjects:1 },
  { title:'Chartered Accountant (CA)', field:'Finance & Accounting', desc:'Manage finances, audit companies, and provide financial advisory. The CA(SA) qualification is one of the most respected in South Africa.', subjects:['Mathematics','Accounting'], minSubjects:2 },
  { title:'Lawyer / Attorney', field:'Law', desc:'Represent clients in legal matters, draft contracts, and advise on rights. Requires an LLB degree and passion for justice.', subjects:['English','History'], minSubjects:1 },
  { title:'Data Scientist', field:'Technology & Statistics', desc:'Analyse large datasets to find patterns and insights. One of the most in-demand and well-paid careers of the 21st century.', subjects:['Mathematics','Physical Sciences'], minSubjects:2 },
  { title:'Environmental Scientist', field:'Environmental Science', desc:'Study the environment and work on conservation and sustainability. Increasingly critical as South Africa faces water and climate challenges.', subjects:['Life Sciences','Geography'], minSubjects:1 },
  { title:'Journalist / Media Professional', field:'Media & Communications', desc:'Report on events, tell stories, and inform the public. English and strong writing skills are essential foundations.', subjects:['English','History'], minSubjects:1 },
  { title:'Teacher / Educator', field:'Education', desc:'Shape the next generation of South Africans. Teachers are in high demand, especially in Maths and Science. Government bursaries available.', subjects:['Mathematics','Physical Sciences','Life Sciences','English','History'], minSubjects:1 },
  { title:'Geologist', field:'Earth Sciences', desc:'Study the earth\'s structure and natural resources. Critical for South Africa\'s mining and energy sectors.', subjects:['Physical Sciences','Mathematics','Geography'], minSubjects:2 },
  { title:'Business Manager', field:'Business & Management', desc:'Lead teams and organisations. MBA programmes build on any undergraduate degree. Strong accounting foundation helps.', subjects:['Mathematics','Accounting'], minSubjects:1 },
  { title:'Architect', field:'Architecture & Design', desc:'Design buildings and spaces. Requires creativity, technical drawing skills, and a 5-year professional degree.', subjects:['Mathematics','Physical Sciences'], minSubjects:2 },
];

const CAREER_SUBJECTS = ['Mathematics','Physical Sciences','Life Sciences','English','History','Geography','Accounting'];
let selectedCareerSubjects = [];

function initCareerExplorer() {
  const tagsEl = document.getElementById('career-tags');
  if (!tagsEl) return;
  tagsEl.innerHTML = CAREER_SUBJECTS.map(s => `
    <button class="career-tag" onclick="toggleCareerSubject('${s}',this)">${s}</button>
  `).join('');
}

function toggleCareerSubject(subject, btn) {
  btn.classList.toggle('selected');
  if (selectedCareerSubjects.includes(subject)) {
    selectedCareerSubjects = selectedCareerSubjects.filter(s => s !== subject);
  } else {
    selectedCareerSubjects.push(subject);
  }
}

function exploreCareers() {
  const resultsEl = document.getElementById('career-results');
  if (!resultsEl) return;

  if (selectedCareerSubjects.length === 0) { showToast('Please select at least one subject'); return; }

  const matched = CAREERS.filter(c => {
    const matches = c.subjects.filter(s => selectedCareerSubjects.includes(s)).length;
    return matches >= c.minSubjects;
  }).sort((a,b) => {
    const aMatch = a.subjects.filter(s => selectedCareerSubjects.includes(s)).length;
    const bMatch = b.subjects.filter(s => selectedCareerSubjects.includes(s)).length;
    return bMatch - aMatch;
  });

  if (matched.length === 0) {
    resultsEl.innerHTML = '<div class="dash-empty" style="background:var(--card);border:1px solid var(--border);border-radius:var(--radius-lg);padding:40px;">No careers matched. Try selecting different subjects.</div>';
    return;
  }

  resultsEl.innerHTML = `
    <div style="margin-bottom:16px;font-size:13px;color:var(--muted);">Found ${matched.length} career path${matched.length!==1?'s':''} matching your subjects:</div>
    ${matched.map(c => `
      <div class="career-result-card">
        <div class="career-field">${c.field}</div>
        <div class="career-title">${c.title}</div>
        <div class="career-desc">${c.desc}</div>
        <div class="career-subjects">${c.subjects.map(s => `<span class="career-subj-pill" style="${selectedCareerSubjects.includes(s)?'border-color:var(--green);color:var(--green);':''}">${s}</span>`).join('')}</div>
      </div>
    `).join('')}
  `;
}

/* ================================
   PAST PAPERS LIBRARY
   ================================ */
const DBE_URL = 'https://www.education.gov.za/Curriculum/NationalSeniorCertificate(NSC)Examinations/NSCPastExaminationPapers.aspx';
const PAPERS = [
  { subject:'maths', year:'2024', name:'Mathematics P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'maths', year:'2024', name:'Mathematics P2', grade:'Grade 12', papers:'Paper 2 + Memo', url:DBE_URL },
  { subject:'maths', year:'2023', name:'Mathematics P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'maths', year:'2023', name:'Mathematics P2', grade:'Grade 12', papers:'Paper 2 + Memo', url:DBE_URL },
  { subject:'maths', year:'2022', name:'Mathematics P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'maths', year:'2021', name:'Mathematics P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'science', year:'2024', name:'Physical Sciences P1', grade:'Grade 12', papers:'Paper 1 (Physics) + Memo', url:DBE_URL },
  { subject:'science', year:'2024', name:'Physical Sciences P2', grade:'Grade 12', papers:'Paper 2 (Chemistry) + Memo', url:DBE_URL },
  { subject:'science', year:'2023', name:'Physical Sciences P1', grade:'Grade 12', papers:'Paper 1 (Physics) + Memo', url:DBE_URL },
  { subject:'science', year:'2022', name:'Physical Sciences P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'english', year:'2024', name:'English Home Language P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'english', year:'2024', name:'English Home Language P2', grade:'Grade 12', papers:'Paper 2 (Literature) + Memo', url:DBE_URL },
  { subject:'english', year:'2023', name:'English Home Language P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'english', year:'2022', name:'English FAL P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'life', year:'2024', name:'Life Sciences P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'life', year:'2024', name:'Life Sciences P2', grade:'Grade 12', papers:'Paper 2 + Memo', url:DBE_URL },
  { subject:'life', year:'2023', name:'Life Sciences P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'accounting', year:'2024', name:'Accounting', grade:'Grade 12', papers:'Paper + Memo', url:DBE_URL },
  { subject:'accounting', year:'2023', name:'Accounting', grade:'Grade 12', papers:'Paper + Memo', url:DBE_URL },
  { subject:'history', year:'2024', name:'History P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
  { subject:'history', year:'2024', name:'History P2', grade:'Grade 12', papers:'Paper 2 + Memo', url:DBE_URL },
  { subject:'history', year:'2023', name:'History P1', grade:'Grade 12', papers:'Paper 1 + Memo', url:DBE_URL },
];

let paperSubjectFilter = 'all';
let paperYearFilter    = 'all';

function initPapers() {
  const grid = document.getElementById('papers-grid');
  if (!grid) return;
  grid.innerHTML = PAPERS.map(p => `
    <div class="paper-card" data-psubj="${p.subject}" data-pyear="${p.year}">
      <div class="paper-subject">${p.subject === 'maths' ? 'Mathematics' : p.subject === 'science' ? 'Physical Sciences' : p.subject === 'english' ? 'English' : p.subject === 'life' ? 'Life Sciences' : p.subject.charAt(0).toUpperCase()+p.subject.slice(1)}</div>
      <div class="paper-name">${p.name}</div>
      <div class="paper-meta">${p.grade} · ${p.year} · ${p.papers}</div>
      <div class="paper-links">
        <a href="${p.url}" target="_blank" class="paper-link">📄 Download</a>
        <a href="${p.url}" target="_blank" class="paper-link">📝 Memo</a>
      </div>
    </div>
  `).join('');
}

function filterPapers(filter, btn) {
  paperSubjectFilter = filter;
  document.querySelectorAll('[data-pfilter]').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  applyPaperFilters();
}

function filterPaperYear(year, btn) {
  paperYearFilter = year;
  document.querySelectorAll('[data-yfilter]').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  applyPaperFilters();
}

function applyPaperFilters() {
  document.querySelectorAll('.paper-card').forEach(c => {
    const matchS = paperSubjectFilter === 'all' || c.dataset.psubj === paperSubjectFilter;
    const matchY = paperYearFilter    === 'all' || c.dataset.pyear === paperYearFilter;
    c.classList.toggle('hidden', !(matchS && matchY));
  });
}

/* ================================
   FLASHCARD BUILDER
   ================================ */
let flashDecks = JSON.parse(localStorage.getItem('sh-flashdecks') || '{}');
let currentDeckKey = 'default';
let currentCardIndex = 0;
let cardFlipped = false;

function saveDecks() { localStorage.setItem('sh-flashdecks', JSON.stringify(flashDecks)); }

function addFlashcard() {
  const front   = document.getElementById('card-front')?.value.trim();
  const back    = document.getElementById('card-back')?.value.trim();
  const deckName = document.getElementById('deck-name')?.value.trim() || 'My Deck';
  const subject  = document.getElementById('deck-subject')?.value || 'Other';

  if (!front || !back) { showToast('Please fill in both question and answer'); return; }

  currentDeckKey = deckName.replace(/\s+/g, '-').toLowerCase();
  if (!flashDecks[currentDeckKey]) flashDecks[currentDeckKey] = { name: deckName, subject, cards: [] };
  flashDecks[currentDeckKey].cards.push({ front, back, rating: null });
  saveDecks();

  document.getElementById('card-front').value = '';
  document.getElementById('card-back').value  = '';
  currentCardIndex = flashDecks[currentDeckKey].cards.length - 1;
  showToast('Card added! 🃏');
  renderFlashcards();
}

function clearDeck() {
  if (!flashDecks[currentDeckKey]) return;
  flashDecks[currentDeckKey].cards = [];
  saveDecks();
  currentCardIndex = 0;
  renderFlashcards();
  showToast('Deck cleared');
}

function renderFlashcards() {
  const deck    = flashDecks[currentDeckKey];
  const cards   = deck?.cards || [];
  const countEl = document.getElementById('card-count-label');
  const progEl  = document.getElementById('fc-progress');
  const countEl2= document.getElementById('deck-card-count');
  if (countEl) countEl.textContent = `${cards.length} card${cards.length!==1?'s':''} in current deck`;
  if (countEl2) countEl2.textContent = `${cards.length} cards`;
  if (progEl) progEl.textContent = cards.length ? `${currentCardIndex+1} / ${cards.length}` : '0 / 0';

  const frontEl = document.getElementById('fc-front-text');
  const backEl  = document.getElementById('fc-back-text');
  const display = document.getElementById('flashcard-display');
  const rating  = document.getElementById('fc-rating');

  if (cards.length === 0) {
    if (frontEl) frontEl.textContent = 'Add cards to start practising';
    if (backEl)  backEl.textContent  = '';
    if (rating)  rating.style.display = 'none';
  } else {
    const card = cards[Math.min(currentCardIndex, cards.length-1)];
    if (frontEl) frontEl.textContent = card.front;
    if (backEl)  backEl.textContent  = card.back;
    if (display) display.classList.remove('flipped');
    cardFlipped = false;
    if (rating) rating.style.display = 'none';
  }

  // Deck list
  const deckList = document.getElementById('deck-list');
  if (deckList) {
    const deckKeys = Object.keys(flashDecks);
    deckList.innerHTML = deckKeys.length
      ? deckKeys.map(k => `
          <div class="deck-item" onclick="switchDeck('${k}')">
            <span class="deck-item-name">${flashDecks[k].name}</span>
            <span class="deck-item-count">${flashDecks[k].cards.length} cards</span>
          </div>`).join('')
      : '<div style="font-size:13px;color:var(--muted);">No decks yet. Add a card to create one.</div>';
  }

  // Cards list
  const cardsList = document.getElementById('cards-list');
  if (cardsList) {
    cardsList.innerHTML = cards.length
      ? cards.map((c,i) => `
          <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border);">
            <span style="font-size:12px;color:var(--muted);width:20px;">${i+1}</span>
            <div style="flex:1;">
              <div style="font-size:13px;color:var(--text);">${c.front}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">${c.back.substring(0,60)}${c.back.length>60?'...':''}</div>
            </div>
            <button class="grade-remove-btn" onclick="removeCard(${i})">✕</button>
          </div>`).join('')
      : '<div style="font-size:13px;color:var(--muted);padding:16px 0;">No cards yet.</div>';
  }
}

function switchDeck(key) { currentDeckKey = key; currentCardIndex = 0; renderFlashcards(); }

function removeCard(i) {
  flashDecks[currentDeckKey]?.cards.splice(i, 1);
  saveDecks();
  if (currentCardIndex >= (flashDecks[currentDeckKey]?.cards.length || 0)) currentCardIndex = 0;
  renderFlashcards();
}

function flipCard() {
  const display = document.getElementById('flashcard-display');
  const rating  = document.getElementById('fc-rating');
  const deck    = flashDecks[currentDeckKey];
  if (!deck?.cards.length) return;
  cardFlipped = !cardFlipped;
  display?.classList.toggle('flipped', cardFlipped);
  if (rating) rating.style.display = cardFlipped ? 'block' : 'none';
}

function nextCard() {
  const deck = flashDecks[currentDeckKey];
  if (!deck?.cards.length) return;
  currentCardIndex = (currentCardIndex + 1) % deck.cards.length;
  renderFlashcards();
}

function prevCard() {
  const deck = flashDecks[currentDeckKey];
  if (!deck?.cards.length) return;
  currentCardIndex = (currentCardIndex - 1 + deck.cards.length) % deck.cards.length;
  renderFlashcards();
}

function rateCard(rating) {
  const deck = flashDecks[currentDeckKey];
  if (!deck?.cards.length) return;
  deck.cards[currentCardIndex].rating = rating;
  saveDecks();
  nextCard();
}

/* ================================
   MOCK EXAM GENERATOR
   ================================ */
const MOCK_QUESTIONS = {
  maths: [
    { q:'Solve for x: 2x² - 8x + 6 = 0', options:['x = 1 or x = 3','x = 2 or x = 4','x = 1 or x = 6','x = 3 or x = 5'], answer:0, marks:4 },
    { q:'What is the derivative of f(x) = 3x³ - 2x² + 5x - 1?', options:['9x² - 4x + 5','9x² - 4x','6x² - 4x + 5','3x² - 4x + 5'], answer:0, marks:3 },
    { q:'A circle has centre (2, -3) and radius 5. Write its equation.', options:['(x-2)² + (y+3)² = 25','(x+2)² + (y-3)² = 25','(x-2)² + (y-3)² = 5','(x+2)² + (y+3)² = 25'], answer:0, marks:3 },
    { q:'Simplify: log₂(32) - log₂(4)', options:['3','8','2','28'], answer:0, marks:2 },
    { q:'What is sin(30°)?', options:['0.5','0.866','1','0.707'], answer:0, marks:2 },
    { q:'The first term of a geometric series is 3 and common ratio is 2. What is the 5th term?', options:['48','24','96','36'], answer:0, marks:3 },
    { q:'Calculate: ∫(4x³ - 2x)dx', options:['x⁴ - x² + C','4x² - 2 + C','12x² - 2 + C','x⁴ - x + C'], answer:0, marks:4 },
    { q:'What is P(A∪B) if P(A)=0.4, P(B)=0.3, P(A∩B)=0.1?', options:['0.6','0.7','0.5','0.8'], answer:0, marks:3 },
  ],
  science: [
    { q:'State Newton\'s Second Law of Motion.', options:['F = ma (net force equals mass times acceleration)','Every action has an equal and opposite reaction','An object at rest stays at rest','Force equals mass times velocity'], answer:0, marks:3 },
    { q:'What is the SI unit of electric charge?', options:['Coulomb (C)','Ampere (A)','Volt (V)','Ohm (Ω)'], answer:0, marks:1 },
    { q:'What is the pH of a neutral solution at 25°C?', options:['7','0','14','1'], answer:0, marks:1 },
    { q:'Which type of radiation has the highest penetrating power?', options:['Gamma rays','Alpha particles','Beta particles','X-rays'], answer:0, marks:2 },
    { q:'What is the electron configuration of Carbon (Z=6)?', options:['1s² 2s² 2p²','1s² 2s² 2p⁴','1s² 2p⁴','1s⁴ 2s² 2p⁰'], answer:0, marks:2 },
    { q:'A wave has frequency 500Hz and wavelength 0.68m. Calculate wave speed.', options:['340 m/s','735 m/s','0.00136 m/s','500 m/s'], answer:0, marks:3 },
    { q:'In organic chemistry, what functional group characterises an alcohol?', options:['-OH (hydroxyl)','C=O (carbonyl)','-COOH (carboxyl)','-NH₂ (amino)'], answer:0, marks:2 },
  ],
  english: [
    { q:'Which figure of speech is used in: "The wind whispered through the trees"?', options:['Personification','Simile','Metaphor','Hyperbole'], answer:0, marks:2 },
    { q:'What is the purpose of a topic sentence in a paragraph?', options:['To introduce the main idea of the paragraph','To conclude the paragraph','To provide evidence','To create suspense'], answer:0, marks:2 },
    { q:'Choose the correct word: "Their/There/They\'re going to the market."', options:["They're",'Their','There',"They are"], answer:0, marks:1 },
    { q:'What is a synonym for "diligent"?', options:['Hardworking','Lazy','Careless','Slow'], answer:0, marks:1 },
    { q:'Which sentence is in passive voice?', options:['The book was written by the author.','The author wrote the book.','The author is writing the book.','The author had written the book.'], answer:0, marks:2 },
    { q:'What does the prefix "mis-" mean in "misunderstand"?', options:['Wrongly','Again','Before','Not'], answer:0, marks:1 },
  ],
  life: [
    { q:'What is the function of mitochondria?', options:['To produce ATP through cellular respiration','To control cell activities','To produce proteins','To store genetic information'], answer:0, marks:2 },
    { q:'What is the process by which cells divide to produce two identical daughter cells?', options:['Mitosis','Meiosis','Binary fission','Budding'], answer:0, marks:2 },
    { q:'Which organ produces insulin?', options:['Pancreas','Liver','Kidney','Spleen'], answer:0, marks:1 },
    { q:'What carries oxygenated blood away from the heart?', options:['Arteries','Veins','Capillaries','Lymph nodes'], answer:0, marks:1 },
    { q:'What is the role of chlorophyll in photosynthesis?', options:['To absorb light energy for the process','To produce oxygen','To absorb CO₂','To store glucose'], answer:0, marks:2 },
    { q:'In a monohybrid cross between Tt × Tt, what is the expected phenotypic ratio?', options:['3:1','1:2:1','1:1','2:1'], answer:0, marks:3 },
  ],
  accounting: [
    { q:'What does the accounting equation state?', options:['Assets = Equity + Liabilities','Revenue - Expenses = Profit','Assets + Liabilities = Equity','Income = Revenue - COGS'], answer:0, marks:2 },
    { q:'What type of account is "Debtors Control"?', options:['Asset account','Liability account','Income account','Expense account'], answer:0, marks:1 },
    { q:'What is depreciation?', options:['The systematic reduction in value of a fixed asset over time','An increase in asset value','Cash paid for an asset','The cost of an asset'], answer:0, marks:2 },
    { q:'In the cash flow statement, which section includes payment of dividends?', options:['Financing activities','Operating activities','Investing activities','Working capital'], answer:0, marks:2 },
    { q:'What is the gross profit ratio formula?', options:['Gross Profit / Net Sales × 100','Net Profit / Gross Sales × 100','Gross Profit / Total Assets × 100','Net Profit / Net Assets × 100'], answer:0, marks:3 },
  ]
};

let examInterval   = null;
let examTimeLeft   = 0;
let examAnswers    = {};
let currentExamQs  = [];

function startMockExam() {
  const subject  = document.getElementById('exam-subject')?.value || 'maths';
  const grade    = document.getElementById('exam-grade')?.value || 'Grade 12';
  const duration = parseInt(document.getElementById('exam-duration')?.value) || 60;

  currentExamQs = MOCK_QUESTIONS[subject] || MOCK_QUESTIONS.maths;
  examAnswers   = {};
  examTimeLeft  = duration * 60;

  document.getElementById('exam-setup').style.display    = 'none';
  document.getElementById('exam-active').style.display   = 'block';
  document.getElementById('exam-results').style.display  = 'none';

  const subjectNames = { maths:'Mathematics', science:'Physical Sciences', english:'English', life:'Life Sciences', accounting:'Accounting' };
  document.getElementById('exam-title').textContent    = `${subjectNames[subject]} Mock Exam`;
  document.getElementById('exam-subtitle').textContent = `${grade} · Answer all ${currentExamQs.length} questions`;

  renderExamQuestions();
  startExamTimer();
}

function renderExamQuestions() {
  const container = document.getElementById('exam-questions');
  if (!container) return;
  container.innerHTML = currentExamQs.map((q, qi) => `
    <div class="exam-question">
      <div class="exam-q-num">Question ${qi+1} · ${q.marks} mark${q.marks!==1?'s':''}</div>
      <div class="exam-q-text">${q.q}</div>
      <div class="exam-options">
        ${q.options.map((opt, oi) => `
          <div class="exam-option" id="eq-${qi}-${oi}" onclick="selectExamAnswer(${qi},${oi})">
            <span style="font-weight:600;color:var(--green);width:20px;">${String.fromCharCode(65+oi)}.</span>
            ${opt}
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function selectExamAnswer(qi, oi) {
  // Remove previous selection for this question
  currentExamQs[qi].options.forEach((_, i) => {
    document.getElementById(`eq-${qi}-${i}`)?.classList.remove('selected');
  });
  document.getElementById(`eq-${qi}-${oi}`)?.classList.add('selected');
  examAnswers[qi] = oi;
}

function startExamTimer() {
  const timerEl = document.getElementById('exam-timer');
  clearInterval(examInterval);
  examInterval = setInterval(() => {
    examTimeLeft--;
    const m = String(Math.floor(examTimeLeft/60)).padStart(2,'0');
    const s = String(examTimeLeft%60).padStart(2,'0');
    if (timerEl) {
      timerEl.textContent = `${m}:${s}`;
      timerEl.className = 'exam-timer' + (examTimeLeft <= 300 ? ' urgent' : '');
    }
    if (examTimeLeft <= 0) { clearInterval(examInterval); submitExam(); }
  }, 1000);
}

function submitExam() {
  clearInterval(examInterval);
  let correct = 0, totalMarks = 0;
  currentExamQs.forEach((q, qi) => {
    totalMarks += q.marks;
    if (examAnswers[qi] === q.answer) correct += q.marks;
  });
  const pct   = Math.round((correct/totalMarks)*100);
  const color = pct >= 70 ? 'var(--green)' : pct >= 50 ? '#ffb400' : '#ff5050';

  document.getElementById('exam-active').style.display  = 'none';
  document.getElementById('exam-results').style.display = 'block';
  document.getElementById('exam-result-score').textContent = `${correct} / ${totalMarks}`;
  document.getElementById('exam-result-pct').textContent   = pct + '%';
  document.getElementById('exam-result-pct').style.color   = color;
  document.getElementById('exam-result-label').textContent = pct >= 70 ? '🎉 Well done!' : pct >= 50 ? '📚 Keep studying!' : '💪 More practice needed';

  // Show review
  const review = document.getElementById('exam-review');
  if (review) {
    review.innerHTML = currentExamQs.map((q, qi) => {
      const chosen  = examAnswers[qi];
      const correct = q.answer;
      return `
        <div class="exam-question">
          <div class="exam-q-num">Q${qi+1}: ${chosen === correct ? '✅ Correct' : '❌ Incorrect'}</div>
          <div class="exam-q-text">${q.q}</div>
          <div class="exam-options">
            ${q.options.map((opt, oi) => `
              <div class="exam-option ${oi===correct?'correct':''} ${oi===chosen&&oi!==correct?'wrong':''}">
                <span style="font-weight:600;width:20px;">${String.fromCharCode(65+oi)}.</span>${opt}
                ${oi===correct?'<span style="margin-left:auto;font-size:12px;color:var(--green);">✓ Correct</span>':''}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  // Track session
  const user = Auth.getUser();
  if (user) Auth.updateUser({ sessionsCompleted: (user.sessionsCompleted || 0) + 1 });
  showToast(`Exam complete! Score: ${pct}%`);
}

function endExam()   { clearInterval(examInterval); resetExam(); }
function resetExam() {
  document.getElementById('exam-setup').style.display   = 'block';
  document.getElementById('exam-active').style.display  = 'none';
  document.getElementById('exam-results').style.display = 'none';
}

/* ================================
   STUDENT BADGES
   ================================ */
const BADGE_DEFS = [
  { id:'first-login',   icon:'🎓', name:'Welcome!',       desc:'Registered on Student Hub',        check: u => !!u },
  { id:'streak-3',      icon:'🔥', name:'On Fire',         desc:'3-day study streak',               check: u => (u.streak||0) >= 3 },
  { id:'streak-7',      icon:'⚡', name:'Week Warrior',    desc:'7-day study streak',               check: u => (u.streak||0) >= 7 },
  { id:'streak-30',     icon:'💎', name:'Diamond Habit',   desc:'30-day study streak',              check: u => (u.streak||0) >= 30 },
  { id:'tasks-10',      icon:'✅', name:'Task Crusher',    desc:'Completed 10 tasks',               check: u => (u.tasksDone||0) >= 10 },
  { id:'tasks-50',      icon:'🏆', name:'100 Club',        desc:'Completed 50 tasks',               check: u => (u.tasksDone||0) >= 50 },
  { id:'sessions-5',    icon:'⏱', name:'Focused',         desc:'Completed 5 study sessions',       check: u => (u.sessionsCompleted||0) >= 5 },
  { id:'sessions-20',   icon:'🧠', name:'Deep Worker',     desc:'Completed 20 study sessions',      check: u => (u.sessionsCompleted||0) >= 20 },
  { id:'days-7',        icon:'📅', name:'Week Active',     desc:'Active for 7 days',                check: u => (u.daysActive||0) >= 7 },
  { id:'days-30',       icon:'🌟', name:'Monthly Scholar', desc:'Active for 30 days',               check: u => (u.daysActive||0) >= 30 },
  { id:'joined-class',  icon:'🏫', name:'Class Connected', desc:'Joined a teacher\'s class',        check: u => !!u.joinCode },
  { id:'goals-set',     icon:'🎯', name:'Goal Setter',     desc:'Set learning goals in profile',    check: u => !!(u.goals && u.goals.length > 10) },
];

function renderBadges(containerId) {
  const el   = document.getElementById(containerId);
  const user = Auth.getUser();
  if (!el) return;

  el.innerHTML = `<div class="badges-grid">${BADGE_DEFS.map(b => {
    const earned = user ? b.check(user) : false;
    return `
      <div class="badge-card ${earned ? 'earned' : 'locked'}">
        <div class="badge-icon">${b.icon}</div>
        <div class="badge-name">${b.name}</div>
        <div class="badge-desc">${b.desc}</div>
        ${earned ? '<div class="badge-earned-tag">✓ Earned</div>' : ''}
      </div>
    `;
  }).join('')}</div>`;
}

/* ================================
   PARENT PORTAL
   ================================ */
const ParentAuth = {
  getParents() { return JSON.parse(localStorage.getItem('sh-parents') || '{}'); },
  saveParents(p) { localStorage.setItem('sh-parents', JSON.stringify(p)); },
  getCurrent() {
    const e = localStorage.getItem('sh-parent-current');
    return e ? (this.getParents()[e] || null) : null;
  },
  register(data) {
    const parents = this.getParents();
    if (parents[data.email]) return { ok: false, msg: 'Email already registered.' };
    parents[data.email] = data;
    this.saveParents(parents);
    localStorage.setItem('sh-parent-current', data.email);
    return { ok: true };
  },
  login(email, pw) {
    const p = this.getParents()[email];
    if (!p)              return { ok: false, msg: 'No account found.' };
    if (p.password!==pw) return { ok: false, msg: 'Incorrect password.' };
    localStorage.setItem('sh-parent-current', email);
    return { ok: true };
  },
  logout() { localStorage.removeItem('sh-parent-current'); window.location.reload(); }
};

function showParentTab(tab) {
  document.querySelectorAll('.teacher-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.teacher-tab').forEach(b => b.classList.remove('active'));
  document.getElementById('pp-'+tab)?.classList.add('active');
  document.getElementById('pt-'+tab)?.classList.add('active');
}

function handleParentRegister(e) {
  e.preventDefault();
  const data = {
    firstName:  document.getElementById('pr-firstname')?.value.trim(),
    lastName:   document.getElementById('pr-lastname')?.value.trim(),
    email:      document.getElementById('pr-email')?.value.trim().toLowerCase(),
    childEmail: document.getElementById('pr-child-email')?.value.trim().toLowerCase(),
    password:   document.getElementById('pr-password')?.value,
  };
  const errEl = document.getElementById('pr-error');
  if (!data.firstName || !data.email || !data.childEmail || !data.password) {
    if (errEl) errEl.textContent = 'Please fill in all fields.'; return;
  }
  const result = ParentAuth.register(data);
  if (!result.ok) { if (errEl) errEl.textContent = result.msg; return; }
  showToast('✅ Parent account created!');
  setTimeout(() => initParentDashboard(), 400);
}

function handleParentLogin(e) {
  e.preventDefault();
  const email = document.getElementById('pl-email')?.value.trim().toLowerCase();
  const pw    = document.getElementById('pl-password')?.value;
  const errEl = document.getElementById('pl-error');
  const result = ParentAuth.login(email, pw);
  if (!result.ok) { if (errEl) errEl.textContent = result.msg; return; }
  showToast('✅ Welcome back!');
  setTimeout(() => initParentDashboard(), 400);
}

function parentLogout() { ParentAuth.logout(); }

function initParentDashboard() {
  const parent = ParentAuth.getCurrent();
  if (!parent) return;

  document.getElementById('parent-auth-section').style.display  = 'none';
  document.getElementById('parent-dashboard').style.display     = 'block';
  document.getElementById('pd-welcome').textContent = `Welcome, ${parent.firstName}`;

  // Find child
  const users = Auth.getUsers();
  const child = users[parent.childEmail];
  const notFound   = document.getElementById('child-not-found');
  const childDash  = document.getElementById('child-dashboard');

  if (!child) {
    if (notFound)  notFound.style.display  = 'block';
    if (childDash) childDash.style.display = 'none';
    return;
  }

  if (notFound)  notFound.style.display  = 'none';
  if (childDash) childDash.style.display = 'block';

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('pd-child-name', child.firstName + ' ' + child.lastName);
  set('pd-child-grade', child.grade || '—');
  set('pd-streak',   child.streak     || 0);
  set('pd-tasks',    child.tasksDone  || 0);
  set('pd-sessions', child.sessionsCompleted || 0);
  set('pd-days',     child.daysActive || 0);
  set('pd-school',   child.school     || '—');
  set('pd-province', child.province   || '—');
  set('pd-joined',   child.joinDate ? new Date(child.joinDate).toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'}) : '—');
  set('pd-last-visit', child.lastVisit || 'Never');
  set('pd-goals',    child.goals    || 'Not set');
  set('pd-subjects', child.subjects || 'Not set');

  // Activity grid
  const grid = document.getElementById('pd-activity-grid');
  if (grid) {
    const log = child.activityLog || [];
    const today = new Date(); today.setHours(0,0,0,0);
    const logMap = {};
    log.forEach(e => { logMap[e.date] = e.level || 1; });
    grid.innerHTML = '';
    for (let i = 27; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const key = d.toDateString();
      const level = logMap[key] || 0;
      const box = document.createElement('div');
      box.className = 'act-box';
      if (level > 0) box.dataset.level = Math.min(level, 3);
      grid.appendChild(box);
    }
  }
}

/* ================================
   PAGE INIT — DOMContentLoaded
   ================================ */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';

  if (page === 'impact.html')       initImpactDashboard();
  if (page === 'explore.html') {
    initExamCountdown();
    initUniversityGrid();
    initCareerExplorer();
    initPapers();
  }
  if (page === 'study-tools.html') renderFlashcards();
  if (page === 'parent-portal.html') {
    const p = ParentAuth.getCurrent();
    if (p) initParentDashboard();
  }

  // Badges on dashboard
  if (page === 'dashboard.html') {
    const badgeSection = document.getElementById('badges-section');
    if (badgeSection) renderBadges('badges-container');
  }
});
