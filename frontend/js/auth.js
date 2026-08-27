/**
 * HOSTELFIX - Authentication & Access Control Module
 */

// Retrieve currently authenticated user from session/localStorage
function getCurrentUser() {
  const session = sessionStorage.getItem('HOSTELFIX_CURRENT_USER') || localStorage.getItem('HOSTELFIX_CURRENT_USER');
  if (!session) return null;
  try {
    return JSON.parse(session);
  } catch (e) {
    return null;
  }
}

// Set active user session
function setCurrentUser(user, remember = true) {
  const str = JSON.stringify(user);
  if (remember) {
    localStorage.setItem('HOSTELFIX_CURRENT_USER', str);
  } else {
    sessionStorage.setItem('HOSTELFIX_CURRENT_USER', str);
  }
}

// Public Student Registration
function registerStudent(formData) {
  const { name, email, password, confirmPassword, hostelBlock, floor, room } = formData;

  if (!name || !email || !password || !hostelBlock || !floor || !room) {
    showToast('Please fill in all required fields.', 'error');
    return false;
  }

  if (password !== confirmPassword) {
    showToast('Passwords do not match.', 'error');
    return false;
  }

  const existing = window.HostelFixStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    showToast('An account with this email already exists.', 'error');
    return false;
  }

  // Security Rule: Public registration strictly creates STUDENT accounts only!
  const newUser = {
    uid: 'usr_' + Date.now(),
    name,
    email: email.toLowerCase(),
    role: 'student',
    hostelBlock,
    floor,
    room,
    createdAt: new Date().toISOString()
  };

  window.HostelFixStore.users.push(newUser);
  window.saveHostelFixStore();

  setCurrentUser(newUser);
  showToast('Registration successful! Redirecting...', 'success');
  
  setTimeout(() => {
    window.location.href = 'student-dashboard.html';
  }, 1000);
  return true;
}

// Login User
function loginUser(email, password, remember = true) {
  const user = window.HostelFixStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    showToast('Invalid email or password.', 'error');
    return false;
  }

  setCurrentUser(user, remember);
  showToast(`Welcome back, ${user.name}!`, 'success');

  setTimeout(() => {
    redirectByRole(user.role);
  }, 800);
  return true;
}

// Role-Based Redirect Engine
function redirectByRole(role) {
  switch (role) {
    case 'admin':
      window.location.href = 'admin-dashboard.html';
      break;
    case 'maintenance':
      window.location.href = 'maintenance-dashboard.html';
      break;
    case 'student':
    default:
      window.location.href = 'student-dashboard.html';
      break;
  }
}

// Quick Demo Login Switcher (Ideal for Expo Judging!)
function quickDemoLogin(role) {
  let demoEmail = 'student.demo@example.com';
  if (role === 'admin') demoEmail = 'admin.demo@example.com';
  if (role === 'maintenance') demoEmail = 'maintenance.demo@example.com';

  const user = window.HostelFixStore.users.find(u => u.email === demoEmail);
  if (user) {
    setCurrentUser(user);
    showToast(`Logging in as ${role.toUpperCase()} demo account...`, 'success');
    setTimeout(() => redirectByRole(user.role), 600);
  }
}

// Route Protection Guard
function protectRoute(allowedRoles = []) {
  const user = getCurrentUser();

  if (!user) {
    showToast('Please log in to access this page.', 'error');
    setTimeout(() => { window.location.href = 'login.html'; }, 300);
    return false;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    showToast('Unauthorized access. Redirecting...', 'error');
    setTimeout(() => redirectByRole(user.role), 800);
    return false;
  }

  return user;
}

// Logout
function logoutUser() {
  sessionStorage.removeItem('HOSTELFIX_CURRENT_USER');
  localStorage.removeItem('HOSTELFIX_CURRENT_USER');
  showToast('Logged out successfully.', 'info');
  setTimeout(() => { window.location.href = 'login.html'; }, 500);
}

// Populate user information in sidebar UI
function populateUserSidebar() {
  const user = getCurrentUser();
  if (!user) return;

  const nameEl = document.getElementById('sidebar-user-name');
  const roleEl = document.getElementById('sidebar-user-role');
  const avatarEl = document.getElementById('sidebar-user-avatar');

  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = user.role.toUpperCase() + (user.hostelBlock ? ` (${user.hostelBlock})` : '');
  if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
}

window.getCurrentUser = getCurrentUser;
window.registerStudent = registerStudent;
window.loginUser = loginUser;
window.quickDemoLogin = quickDemoLogin;
window.protectRoute = protectRoute;
window.logoutUser = logoutUser;
window.populateUserSidebar = populateUserSidebar;
