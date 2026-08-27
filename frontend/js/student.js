/**
 * HOSTELFIX - Student Dashboard & Complaint Submission Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  const user = window.protectRoute(['student']);
  if (!user) return;

  window.populateUserSidebar();
  if (window.initNotifications) window.initNotifications();

  // Load Student Dashboard Stats & Recent Complaints if on student-dashboard.html
  if (document.getElementById('student-dashboard-root')) {
    renderStudentDashboard(user);
  }

  // Bind Submit Complaint Form if on complaint.html
  if (document.getElementById('complaint-form')) {
    initComplaintForm(user);
  }

  // Bind My Complaints List if on my-complaints.html
  if (document.getElementById('my-complaints-list')) {
    renderMyComplaints(user);
  }

  // Bind Complaint Details if on complaint-details.html
  if (document.getElementById('complaint-details-root')) {
    renderComplaintDetails(user);
  }
});

// Render Student Dashboard Overview
function renderStudentDashboard(user) {
  const nameEl = document.getElementById('student-welcome-name');
  if (nameEl) nameEl.textContent = user.name;

  const studentComplaints = window.HostelFixStore.complaints.filter(c => c.studentId === user.uid || c.studentEmail === user.email);

  const total = studentComplaints.length;
  const pending = studentComplaints.filter(c => c.status === 'Reported').length;
  const inProgress = studentComplaints.filter(c => c.status === 'Assigned' || c.status === 'In Progress').length;
  const resolved = studentComplaints.filter(c => c.status === 'Resolved').length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('stat-in-progress').textContent = inProgress;
  document.getElementById('stat-resolved').textContent = resolved;

  // Render recent complaints table
  const recentTable = document.getElementById('recent-complaints-body');
  if (!recentTable) return;

  if (studentComplaints.length === 0) {
    recentTable.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--neutral-400);">No complaints filed yet. Click "New Complaint" to report an issue.</td></tr>`;
    return;
  }

  recentTable.innerHTML = studentComplaints.slice(0, 5).map(c => `
    <tr>
      <td><strong>${c.id}</strong></td>
      <td>${c.category}</td>
      <td>${c.hostelBlock} - ${c.room}</td>
      <td>${window.renderPriorityBadge(c.priority)}</td>
      <td>${window.renderStatusBadge(c.status)}</td>
      <td>
        <a href="complaint-details.html?id=${c.id}" class="btn btn-secondary btn-sm">View Details</a>
      </td>
    </tr>
  `).join('');
}

// Complaint Form Handler with Photo Upload & Smart Suggestion
function initComplaintForm(user) {
  // Pre-fill student hostel details
  const blockSelect = document.getElementById('hostelBlock');
  const floorSelect = document.getElementById('floor');
  const roomInput = document.getElementById('roomNumber');

  if (blockSelect) blockSelect.value = user.hostelBlock || 'Block A';
  if (floorSelect) floorSelect.value = user.floor || '3';
  if (roomInput) roomInput.value = user.room || '312';

  // Smart Keyword Detector on input
  const titleInput = document.getElementById('complaintTitle');
  const descInput = document.getElementById('complaintDescription');
  const catSelect = document.getElementById('complaintCategory');
  const prioritySelect = document.getElementById('complaintPriority');
  const suggestionBox = document.getElementById('smart-suggestion-box');

  function runSmartCheck() {
    const title = titleInput ? titleInput.value : '';
    const desc = descInput ? descInput.value : '';
    if (title.length > 3 || desc.length > 5) {
      const suggestion = window.suggestCategoryAndPriority(title, desc);
      if (suggestionBox) {
        suggestionBox.style.display = 'flex';
        suggestionBox.innerHTML = `✨ <strong>Smart Suggestion:</strong> System detected Category: <strong>${suggestion.category}</strong> | Priority: <strong>${suggestion.priority}</strong>. Click <button type="button" onclick="applySmartSuggestion('${suggestion.category}', '${suggestion.priority}')" style="margin-left: 0.5rem; border: none; background: var(--primary-600); color: white; padding: 2px 8px; border-radius: 4px; cursor: pointer;">Apply</button>`;
      }
    } else if (suggestionBox) {
      suggestionBox.style.display = 'none';
    }
  }

  if (titleInput) titleInput.addEventListener('input', runSmartCheck);
  if (descInput) descInput.addEventListener('input', runSmartCheck);

  // File Upload Drag and Drop + Preview
  const dropzone = document.getElementById('image-dropzone');
  const fileInput = document.getElementById('imageFile');
  const previewImg = document.getElementById('image-preview');

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files.length) {
        fileInput.files = e.dataTransfer.files;
        showFilePreview(fileInput.files[0], previewImg);
      }
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files.length) showFilePreview(fileInput.files[0], previewImg);
    });
  }

  // Handle Submission
  const form = document.getElementById('complaint-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const description = descInput.value.trim();
    const hostelBlock = blockSelect.value;
    const floor = floorSelect.value;
    const room = roomInput.value.trim();
    const category = catSelect.value;
    const priority = prioritySelect.value;

    if (!title || !description || !room) {
      window.showToast('Please complete all required fields.', 'error');
      return;
    }

    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Uploading evidence & submitting...';
    }

    // Default image or user uploaded photo preview
    let imageUrl = previewImg.src && previewImg.style.display !== 'none' ? previewImg.src : '';

    const newId = 'HF-' + Math.floor(10000 + Math.random() * 90000);
    const newComplaint = {
      id: newId,
      studentId: user.uid,
      studentName: user.name,
      studentEmail: user.email,
      hostelBlock,
      floor,
      room,
      category,
      priority,
      status: 'Reported',
      title,
      description,
      imageUrl,
      assignedTo: '',
      assignedStaffName: '',
      resolutionNote: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    window.HostelFixStore.complaints.unshift(newComplaint);

    // Notify admins
    if (window.addNotification) {
      window.addNotification('admin', 'New Complaint Reported', `New complaint #${newId} submitted from ${hostelBlock} Room ${room} (${category}).`, 'info', newId);
    }

    window.saveHostelFixStore();

    window.showToast(`Complaint ${newId} submitted successfully!`, 'success');
    setTimeout(() => {
      window.location.href = `complaint-details.html?id=${newId}`;
    }, 1000);
  });
}

function applySmartSuggestion(cat, prio) {
  const catSelect = document.getElementById('complaintCategory');
  const prioritySelect = document.getElementById('complaintPriority');
  if (catSelect) catSelect.value = cat;
  if (prioritySelect) prioritySelect.value = prio;
  window.showToast('Smart suggestions applied!', 'info');
}

function showFilePreview(file, previewImg) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    previewImg.src = e.target.result;
    previewImg.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

// Render Student Complaints Listing
function renderMyComplaints(user) {
  const container = document.getElementById('my-complaints-list');
  const filterStatus = document.getElementById('filter-status');
  const filterCategory = document.getElementById('filter-category');

  function filterAndDisplay() {
    let list = window.HostelFixStore.complaints.filter(c => c.studentId === user.uid || c.studentEmail === user.email);

    if (filterStatus && filterStatus.value !== 'all') {
      list = list.filter(c => c.status === filterStatus.value);
    }
    if (filterCategory && filterCategory.value !== 'all') {
      list = list.filter(c => c.category === filterCategory.value);
    }

    if (list.length === 0) {
      container.innerHTML = `
        <div class="panel" style="text-align: center; padding: 3rem;">
          <div style="font-size: 2.5rem; color: var(--neutral-400); margin-bottom: 1rem;">📋</div>
          <h3 style="font-weight: 700; color: var(--neutral-800);">No Complaints Found</h3>
          <p style="color: var(--neutral-500); margin-bottom: 1.5rem;">There are no complaints matching your selected criteria.</p>
          <a href="complaint.html" class="btn btn-primary">File a New Complaint</a>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map(c => `
      <div class="panel" style="margin-bottom: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
          <div>
            <span style="font-size: 0.8rem; font-weight: 700; color: var(--primary-600);">${c.id}</span>
            <h3 style="font-size: 1.2rem; font-weight: 700; margin: 0.2rem 0;">${c.title}</h3>
            <div style="font-size: 0.85rem; color: var(--neutral-500);">${c.hostelBlock} • Floor ${c.floor} • Room ${c.room} | Category: <strong>${c.category}</strong></div>
          </div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            ${window.renderPriorityBadge(c.priority)}
            ${window.renderStatusBadge(c.status)}
          </div>
        </div>

        <div style="margin: 1.5rem 0;">
          ${window.renderTimeline(c.status)}
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; pt-1; border-top: 1px solid var(--neutral-100);">
          <span style="font-size: 0.8rem; color: var(--neutral-400);">Reported on: ${window.formatDate(c.createdAt)}</span>
          <a href="complaint-details.html?id=${c.id}" class="btn btn-secondary btn-sm">Full Details & Track</a>
        </div>
      </div>
    `).join('');
  }

  if (filterStatus) filterStatus.addEventListener('change', filterAndDisplay);
  if (filterCategory) filterCategory.addEventListener('change', filterAndDisplay);

  filterAndDisplay();
}

// Render Single Complaint Details Page
function renderComplaintDetails(user) {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  const complaint = window.HostelFixStore.complaints.find(c => c.id === id);
  const root = document.getElementById('complaint-details-root');

  if (!complaint) {
    root.innerHTML = `<div class="panel" style="text-align: center; padding: 3rem;"><h2>Complaint Not Found</h2><p style="color: var(--neutral-500); margin: 1rem 0;">No complaint found with ID ${id}</p><a href="my-complaints.html" class="btn btn-primary">Back to My Complaints</a></div>`;
    return;
  }

  root.innerHTML = `
    <div class="panel">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
        <div>
          <div style="font-size: 0.85rem; font-weight: 700; color: var(--primary-600);">${complaint.id}</div>
          <h2 style="font-size: 1.6rem; font-weight: 800; color: var(--neutral-900);">${complaint.title}</h2>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          ${window.renderPriorityBadge(complaint.priority)}
          ${window.renderStatusBadge(complaint.status)}
        </div>
      </div>

      <div style="margin: 2rem 0; padding: 1.5rem; background: var(--neutral-50); border-radius: var(--radius-md);">
        <h4 style="font-weight: 700; margin-bottom: 0.5rem; color: var(--neutral-700);">Current Maintenance Progress</h4>
        ${window.renderTimeline(complaint.status)}
      </div>

      <div class="grid-2">
        <div>
          <h4 style="font-weight: 700; margin-bottom: 0.75rem;">Complaint Details</h4>
          <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
            <tr><td style="padding: 0.5rem 0; color: var(--neutral-500);">Student:</td><td><strong>${complaint.studentName}</strong> (${complaint.studentEmail})</td></tr>
            <tr><td style="padding: 0.5rem 0; color: var(--neutral-500);">Location:</td><td>${complaint.hostelBlock}, Floor ${complaint.floor}, Room ${complaint.room}</td></tr>
            <tr><td style="padding: 0.5rem 0; color: var(--neutral-500);">Category:</td><td>${complaint.category}</td></tr>
            <tr><td style="padding: 0.5rem 0; color: var(--neutral-500);">Assigned Staff:</td><td>${complaint.assignedStaffName || '<em>Not assigned yet</em>'}</td></tr>
            <tr><td style="padding: 0.5rem 0; color: var(--neutral-500);">Reported Date:</td><td>${window.formatDate(complaint.createdAt)}</td></tr>
            <tr><td style="padding: 0.5rem 0; color: var(--neutral-500);">Last Updated:</td><td>${window.formatDate(complaint.updatedAt)}</td></tr>
          </table>

          <div style="margin-top: 1.5rem;">
            <h4 style="font-weight: 700; margin-bottom: 0.5rem;">Description</h4>
            <p style="color: var(--neutral-700); line-height: 1.6; background: #fff; padding: 1rem; border: 1px solid var(--neutral-200); border-radius: var(--radius-md);">${complaint.description}</p>
          </div>

          ${complaint.resolutionNote ? `
            <div style="margin-top: 1.5rem; background: var(--status-resolved-bg); border: 1px solid rgba(5, 150, 105, 0.2); padding: 1rem; border-radius: var(--radius-md);">
              <h4 style="font-weight: 700; color: var(--status-resolved-text); margin-bottom: 0.25rem;">Resolution Note</h4>
              <p style="color: var(--neutral-800); font-size: 0.9rem;">${complaint.resolutionNote}</p>
            </div>
          ` : ''}
        </div>

        <div>
          <h4 style="font-weight: 700; margin-bottom: 0.75rem;">Uploaded Photo Evidence</h4>
          ${complaint.imageUrl ? `
            <img src="${complaint.imageUrl}" alt="Complaint evidence" style="width: 100%; max-height: 320px; object-fit: cover; border-radius: var(--radius-md); border: 1px solid var(--neutral-200); box-shadow: var(--shadow-sm);" />
          ` : `
            <div style="height: 200px; background: var(--neutral-100); border: 2px dashed var(--neutral-300); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: var(--neutral-400);">No photo evidence attached</div>
          `}
        </div>
      </div>
    </div>
  `;
}

window.applySmartSuggestion = applySmartSuggestion;
