/**
 * HOSTELFIX - Real-Time Notification System Module
 */

function initNotifications() {
  const user = window.getCurrentUser();
  if (!user) return;

  const btn = document.getElementById('notification-bell');
  const badge = document.getElementById('notification-count');
  
  if (!btn) return;

  // Filter notifications for current user
  const userNotifs = window.HostelFixStore.notifications.filter(n => n.userId === user.uid || user.role === 'admin');
  const unreadCount = userNotifs.filter(n => !n.read).length;

  if (badge) {
    if (unreadCount > 0) {
      badge.textContent = unreadCount;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleNotificationMenu(userNotifs);
  });
}

function toggleNotificationMenu(notifs) {
  let menu = document.getElementById('notification-menu');
  if (menu) {
    menu.remove();
    return;
  }

  menu = document.createElement('div');
  menu.id = 'notification-menu';
  menu.style.cssText = `
    position: absolute;
    top: 60px;
    right: 2rem;
    width: 320px;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-xl);
    z-index: 50;
    overflow: hidden;
  `;

  const header = `
    <div style="padding: 0.85rem 1rem; border-bottom: 1px solid var(--neutral-100); display: flex; justify-content: space-between; align-items: center;">
      <strong style="font-size: 0.9rem;">Notifications</strong>
      <button onclick="markAllNotificationsRead()" style="background: none; border: none; color: var(--primary-600); font-size: 0.75rem; cursor: pointer;">Mark all read</button>
    </div>
  `;

  let listHtml = '';
  if (notifs.length === 0) {
    listHtml = '<div style="padding: 1.5rem; text-align: center; color: var(--neutral-400); font-size: 0.85rem;">No notifications yet.</div>';
  } else {
    listHtml = `<div style="max-height: 300px; overflow-y: auto;">` +
      notifs.map(n => `
        <div style="padding: 0.75rem 1rem; border-bottom: 1px solid var(--neutral-100); background: ${n.read ? 'white' : 'var(--primary-50)'};">
          <div style="font-weight: 600; font-size: 0.85rem;">${n.title}</div>
          <div style="font-size: 0.8rem; color: var(--neutral-600); margin-top: 0.2rem;">${n.message}</div>
          <div style="font-size: 0.7rem; color: var(--neutral-400); margin-top: 0.25rem;">${window.formatDate ? window.formatDate(n.createdAt) : n.createdAt}</div>
        </div>
      `).join('') + `</div>`;
  }

  menu.innerHTML = header + listHtml;
  document.body.appendChild(menu);

  document.addEventListener('click', function closeMenu(e) {
    if (!menu.contains(e.target) && e.target.id !== 'notification-bell') {
      menu.remove();
      document.removeEventListener('click', closeMenu);
    }
  });
}

function markAllNotificationsRead() {
  const user = window.getCurrentUser();
  if (!user) return;

  window.HostelFixStore.notifications.forEach(n => {
    if (n.userId === user.uid || user.role === 'admin') {
      n.read = true;
    }
  });
  window.saveHostelFixStore();

  const menu = document.getElementById('notification-menu');
  if (menu) menu.remove();
  initNotifications();
  if (window.showToast) window.showToast('All notifications marked as read', 'info');
}

function addNotification(userId, title, message, type = 'info', complaintId = '') {
  const newNotif = {
    id: 'notif_' + Date.now(),
    userId,
    title,
    message,
    type,
    complaintId,
    read: false,
    createdAt: new Date().toISOString()
  };
  window.HostelFixStore.notifications.unshift(newNotif);
  window.saveHostelFixStore();
  initNotifications();
}

window.initNotifications = initNotifications;
window.addNotification = addNotification;
window.markAllNotificationsRead = markAllNotificationsRead;
