/**
 * HOSTELFIX - Admin & Warden Dashboard Module
 */

document.addEventListener('DOMContentLoaded', () => {
  const user = window.protectRoute(['admin']);
  if (!user) return;

  window.populateUserSidebar();
  if (window.initNotifications) window.initNotifications();

  if (document.getElementById('admin-dashboard-root')) {
    renderAdminDashboard();
  }
});

function renderAdminDashboard() {
  const complaints = window.HostelFixStore.complaints;
  const staffMembers = window.HostelFixStore.users.filter(u => u.role === 'maintenance');

  // Stats calculation
  const total = complaints.length;
  const reported = complaints.filter(c => c.status === 'Reported').length;
  const assigned = complaints.filter(c => c.status === 'Assigned').length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const emergency = complaints.filter(c => c.priority === 'Emergency').length;

  document.getElementById('admin-stat-total').textContent = total;
  document.getElementById('admin-stat-reported').textContent = reported;
  document.getElementById('admin-stat-assigned').textContent = assigned;
  document.getElementById('admin-stat-inprogress').textContent = inProgress;
  document.getElementById('admin-stat-resolved').textContent = resolved;
  document.getElementById('admin-stat-emergency').textContent = emergency;

  // Render Table & Filter Bindings
  const tableBody = document.getElementById('admin-complaints-body');
  const searchInput = document.getElementById('admin-search');
  const blockFilter = document.getElementById('admin-filter-block');
  const categoryFilter = document.getElementById('admin-filter-category');
  const statusFilter = document.getElementById('admin-filter-status');
  const priorityFilter = document.getElementById('admin-filter-priority');
  const sortSelect = document.getElementById('admin-sort');

  function filterAndRenderTable() {
    let filtered = [...window.HostelFixStore.complaints];

    // Search Query
    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.toLowerCase().trim();
      filtered = filtered.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.studentName.toLowerCase().includes(q) ||
        c.room.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q)
      );
    }

    // Filters
    if (blockFilter && blockFilter.value !== 'all') filtered = filtered.filter(c => c.hostelBlock === blockFilter.value);
    if (categoryFilter && categoryFilter.value !== 'all') filtered = filtered.filter(c => c.category === categoryFilter.value);
    if (statusFilter && statusFilter.value !== 'all') filtered = filtered.filter(c => c.status === statusFilter.value);
    if (priorityFilter && priorityFilter.value !== 'all') filtered = filtered.filter(c => c.priority === priorityFilter.value);

    // Sorting
    if (sortSelect) {
      if (sortSelect.value === 'newest') filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      if (sortSelect.value === 'oldest') filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      if (sortSelect.value === 'priority') {
        const pOrder = { 'Emergency': 4, 'High': 3, 'Normal': 2, 'Low': 1 };
        filtered.sort((a, b) => (pOrder[b.priority] || 0) - (pOrder[a.priority] || 0));
      }
    }

    if (!tableBody) return;

    if (filtered.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 2rem; color: var(--neutral-400);">No complaints matched the criteria.</td></tr>`;
      return;
    }

    tableBody.innerHTML = filtered.map(c => `
      <tr>
        <td><strong>${c.id}</strong></td>
        <td>
          <div style="font-weight: 600; color: var(--neutral-900);">${c.studentName}</div>
          <div style="font-size: 0.75rem; color: var(--neutral-400);">${c.studentEmail}</div>
        </td>
        <td>${c.hostelBlock} - R${c.room}</td>
        <td>${c.category}</td>
        <td>${window.renderPriorityBadge(c.priority)}</td>
        <td>${window.renderStatusBadge(c.status)}</td>
        <td>${c.assignedStaffName ? `<span style="color: var(--primary-700); font-weight: 600;">🛠️ ${c.assignedStaffName}</span>` : '<em style="color: var(--neutral-400);">Unassigned</em>'}</td>
        <td style="font-size: 0.8rem;">${window.formatDate(c.createdAt)}</td>
        <td>
          <div style="display: flex; gap: 0.35rem;">
            <button class="btn btn-secondary btn-sm" onclick="openAdminManageModal('${c.id}')">Manage</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  // Bind Listeners
  [searchInput, blockFilter, categoryFilter, statusFilter, priorityFilter, sortSelect].forEach(el => {
    if (el) el.addEventListener('input', filterAndRenderTable);
    if (el) el.addEventListener('change', filterAndRenderTable);
  });

  filterAndRenderTable();
  renderAnalyticsOverview(complaints);
}

// Modal Admin Control for Staff Assignment & Status Changes
function openAdminManageModal(complaintId) {
  const complaint = window.HostelFixStore.complaints.find(c => c.id === complaintId);
  if (!complaint) return;

  const staffMembers = window.HostelFixStore.users.filter(u => u.role === 'maintenance');

  let overlay = document.getElementById('admin-modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'admin-modal-overlay';
    overlay.className = 'modal-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h3 style="font-weight: 700;">Manage Complaint #${complaint.id}</h3>
        <button onclick="closeAdminModal()" style="border: none; background: none; font-size: 1.25rem; cursor: pointer;">&times;</button>
      </div>

      <div style="margin-bottom: 1rem; font-size: 0.9rem; background: var(--neutral-50); padding: 0.85rem; border-radius: var(--radius-md);">
        <strong>${complaint.title}</strong><br/>
        <span style="color: var(--neutral-500); font-size: 0.8rem;">${complaint.studentName} | ${complaint.hostelBlock} Room ${complaint.room}</span>
      </div>

      <form id="admin-manage-form">
        <div class="form-group">
          <label class="form-label">Assign Maintenance Staff</label>
          <select id="modal-staff-id" class="form-control">
            <option value="">-- Select Staff Member --</option>
            ${staffMembers.map(s => `
              <option value="${s.uid}" ${complaint.assignedTo === s.uid ? 'selected' : ''}>
                ${s.name} (${s.specialization || 'General Maintenance'})
              </option>
            `).join('')}
          </select>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Complaint Status</label>
            <select id="modal-status" class="form-control">
              <option value="Reported" ${complaint.status === 'Reported' ? 'selected' : ''}>Reported</option>
              <option value="Assigned" ${complaint.status === 'Assigned' ? 'selected' : ''}>Assigned</option>
              <option value="In Progress" ${complaint.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Resolved" ${complaint.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
              <option value="Rejected" ${complaint.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Priority Level</label>
            <select id="modal-priority" class="form-control">
              <option value="Low" ${complaint.priority === 'Low' ? 'selected' : ''}>Low</option>
              <option value="Normal" ${complaint.priority === 'Normal' ? 'selected' : ''}>Normal</option>
              <option value="High" ${complaint.priority === 'High' ? 'selected' : ''}>High</option>
              <option value="Emergency" ${complaint.priority === 'Emergency' ? 'selected' : ''}>Emergency</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Resolution / Admin Note</label>
          <textarea id="modal-note" class="form-control" rows="2" placeholder="Optional notes for student or staff...">${complaint.resolutionNote || ''}</textarea>
        </div>

        <div style="display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1.5rem;">
          <button type="button" onclick="closeAdminModal()" class="btn btn-secondary">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    </div>
  `;

  overlay.classList.add('active');

  const form = document.getElementById('admin-manage-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const staffId = document.getElementById('modal-staff-id').value;
    const newStatus = document.getElementById('modal-status').value;
    const newPriority = document.getElementById('modal-priority').value;
    const note = document.getElementById('modal-note').value;

    const staffObj = staffMembers.find(s => s.uid === staffId);

    complaint.status = newStatus;
    complaint.priority = newPriority;
    complaint.assignedTo = staffId || '';
    complaint.assignedStaffName = staffObj ? staffObj.name : '';
    complaint.resolutionNote = note;
    complaint.updatedAt = new Date().toISOString();

    if (newStatus === 'Resolved' && !complaint.resolvedAt) {
      complaint.resolvedAt = new Date().toISOString();
    }

    // Automatically transition Reported -> Assigned if staff is set
    if (staffId && newStatus === 'Reported') {
      complaint.status = 'Assigned';
    }

    window.saveHostelFixStore();

    // Trigger Notification for Student
    if (window.addNotification) {
      window.addNotification(
        complaint.studentId,
        `Complaint #${complaint.id} Updated`,
        `Status changed to "${complaint.status}"${staffObj ? ` and assigned to ${staffObj.name}` : ''}.`,
        'info',
        complaint.id
      );
    }

    window.showToast(`Complaint ${complaint.id} updated!`, 'success');
    closeAdminModal();
    renderAdminDashboard();
  });
}

function closeAdminModal() {
  const overlay = document.getElementById('admin-modal-overlay');
  if (overlay) overlay.classList.remove('active');
}

// Calculate & Render Analytics Breakdown
function renderAnalyticsOverview(complaints) {
  const catChart = document.getElementById('analytics-category-chart');
  const blockChart = document.getElementById('analytics-block-chart');

  if (!catChart || !blockChart) return;

  // Category Aggregation
  const catCounts = {};
  const blockCounts = {};

  complaints.forEach(c => {
    catCounts[c.category] = (catCounts[c.category] || 0) + 1;
    blockCounts[c.hostelBlock] = (blockCounts[c.hostelBlock] || 0) + 1;
  });

  catChart.innerHTML = Object.entries(catCounts).map(([cat, count]) => {
    const pct = Math.round((count / complaints.length) * 100);
    return `
      <div style="margin-bottom: 0.75rem;">
        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.25rem;">
          <span>${cat}</span>
          <strong>${count} (${pct}%)</strong>
        </div>
        <div style="height: 8px; background: var(--neutral-100); border-radius: 4px; overflow: hidden;">
          <div style="height: 100%; width: ${pct}%; background: var(--primary-600);"></div>
        </div>
      </div>
    `;
  }).join('');

  blockChart.innerHTML = Object.entries(blockCounts).map(([block, count]) => {
    const pct = Math.round((count / complaints.length) * 100);
    return `
      <div style="margin-bottom: 0.75rem;">
        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.25rem;">
          <span>${block}</span>
          <strong>${count} (${pct}%)</strong>
        </div>
        <div style="height: 8px; background: var(--neutral-100); border-radius: 4px; overflow: hidden;">
          <div style="height: 100%; width: ${pct}%; background: var(--accent-600);"></div>
        </div>
      </div>
    `;
  }).join('');
}

window.openAdminManageModal = openAdminManageModal;
window.closeAdminModal = closeAdminModal;
