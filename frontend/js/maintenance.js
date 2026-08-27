/**
 * HOSTELFIX - Maintenance Staff Job Management Module
 */

document.addEventListener('DOMContentLoaded', () => {
  const user = window.protectRoute(['maintenance']);
  if (!user) return;

  window.populateUserSidebar();
  if (window.initNotifications) window.initNotifications();

  if (document.getElementById('maintenance-dashboard-root')) {
    renderMaintenanceDashboard(user);
  }
});

function renderMaintenanceDashboard(user) {
  // Filter jobs assigned to this maintenance user (or all assigned/in-progress jobs if demo)
  const allComplaints = window.HostelFixStore.complaints;
  
  const assignedJobs = allComplaints.filter(c => c.assignedTo === user.uid || (user.email === 'maintenance.demo@example.com' && (c.status === 'Assigned' || c.status === 'In Progress')));
  const activeJobs = assignedJobs.filter(c => c.status === 'In Progress');
  const completedJobs = allComplaints.filter(c => (c.assignedTo === user.uid || user.email === 'maintenance.demo@example.com') && c.status === 'Resolved');

  document.getElementById('maint-stat-assigned').textContent = assignedJobs.length;
  document.getElementById('maint-stat-active').textContent = activeJobs.length;
  document.getElementById('maint-stat-completed').textContent = completedJobs.length;

  const container = document.getElementById('maintenance-jobs-list');
  if (!container) return;

  if (assignedJobs.length === 0) {
    container.innerHTML = `
      <div class="panel" style="text-align: center; padding: 3rem;">
        <div style="font-size: 2.5rem; color: var(--neutral-400); margin-bottom: 1rem;">🛠️</div>
        <h3 style="font-weight: 700;">No Assigned Jobs Currently</h3>
        <p style="color: var(--neutral-500);">You're all caught up! New assigned maintenance jobs will appear here in real time.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = assignedJobs.map(c => `
    <div class="panel" style="margin-bottom: 1.5rem;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem;">
        <div>
          <span style="font-size: 0.8rem; font-weight: 700; color: var(--primary-600);">${c.id}</span>
          <h3 style="font-size: 1.25rem; font-weight: 800; margin: 0.2rem 0;">${c.title}</h3>
          <div style="font-size: 0.85rem; color: var(--neutral-600);">${c.hostelBlock} • Floor ${c.floor} • <strong>Room ${c.room}</strong> | Student: ${c.studentName}</div>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          ${window.renderPriorityBadge(c.priority)}
          ${window.renderStatusBadge(c.status)}
        </div>
      </div>

      <div style="background: var(--neutral-50); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1rem; font-size: 0.9rem;">
        <strong>Description:</strong> ${c.description}
      </div>

      ${c.imageUrl ? `
        <div style="margin-bottom: 1rem;">
          <a href="${c.imageUrl}" target="_blank" style="font-size: 0.85rem; color: var(--primary-600); display: inline-flex; align-items: center; gap: 0.25rem;">📸 View Attached Evidence Image</a>
        </div>
      ` : ''}

      <div style="display: flex; justify-content: space-between; align-items: center; pt-1; border-top: 1px solid var(--neutral-100);">
        <span style="font-size: 0.8rem; color: var(--neutral-400);">Assigned: ${window.formatDate(c.createdAt)}</span>
        
        <div style="display: flex; gap: 0.5rem;">
          ${c.status === 'Assigned' ? `
            <button onclick="updateJobStatus('${c.id}', 'In Progress')" class="btn btn-primary btn-sm">▶️ Start Work</button>
          ` : ''}

          ${c.status === 'In Progress' ? `
            <button onclick="openResolveModal('${c.id}')" class="btn btn-success btn-sm">✅ Mark Resolved</button>
          ` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

function updateJobStatus(complaintId, newStatus) {
  const complaint = window.HostelFixStore.complaints.find(c => c.id === complaintId);
  if (!complaint) return;

  const user = window.getCurrentUser();
  complaint.status = newStatus;
  complaint.updatedAt = new Date().toISOString();

  window.saveHostelFixStore();

  // Student Notification
  if (window.addNotification) {
    window.addNotification(
      complaint.studentId,
      `Maintenance Update on #${complaint.id}`,
      `Staff member ${user.name} has set status to "${newStatus}".`,
      'info',
      complaint.id
    );
  }

  window.showToast(`Job status updated to ${newStatus}!`, 'success');
  renderMaintenanceDashboard(user);
}

function openResolveModal(complaintId) {
  const complaint = window.HostelFixStore.complaints.find(c => c.id === complaintId);
  if (!complaint) return;

  let overlay = document.getElementById('maint-modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'maint-modal-overlay';
    overlay.className = 'modal-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="modal-content">
      <h3 style="font-weight: 700; margin-bottom: 0.5rem;">Complete Maintenance Job #${complaint.id}</h3>
      <p style="font-size: 0.85rem; color: var(--neutral-500); margin-bottom: 1rem;">Please add a resolution note explaining what repairs were completed.</p>

      <form id="resolve-job-form">
        <div class="form-group">
          <label class="form-label">Resolution Note / Remarks</label>
          <textarea id="resolve-note" class="form-control" rows="3" required placeholder="e.g. Replaced faulty regulator switch and tested fan operation."></textarea>
        </div>

        <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
          <button type="button" onclick="closeResolveModal()" class="btn btn-secondary">Cancel</button>
          <button type="submit" class="btn btn-success">Confirm Resolution</button>
        </div>
      </form>
    </div>
  `;

  overlay.classList.add('active');

  const form = document.getElementById('resolve-job-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const note = document.getElementById('resolve-note').value;
    const user = window.getCurrentUser();

    complaint.status = 'Resolved';
    complaint.resolutionNote = note;
    complaint.resolvedAt = new Date().toISOString();
    complaint.updatedAt = new Date().toISOString();

    window.saveHostelFixStore();

    if (window.addNotification) {
      window.addNotification(
        complaint.studentId,
        `Complaint #${complaint.id} Resolved!`,
        `Your complaint has been marked resolved by ${user.name}. Note: ${note}`,
        'resolved',
        complaint.id
      );
    }

    window.showToast(`Job ${complaint.id} successfully resolved!`, 'success');
    closeResolveModal();
    renderMaintenanceDashboard(user);
  });
}

function closeResolveModal() {
  const overlay = document.getElementById('maint-modal-overlay');
  if (overlay) overlay.classList.remove('active');
}

window.updateJobStatus = updateJobStatus;
window.openResolveModal = openResolveModal;
window.closeResolveModal = closeResolveModal;
