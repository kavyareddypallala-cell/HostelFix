/**
 * HOSTELFIX - Utilities & Helper Functions
 */

// Toast Notifications Engine
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = 'ℹ️';
  if (type === 'success') icon = '✅';
  if (type === 'error') icon = '⚠️';

  toast.innerHTML = `<span>${icon}</span> <div>${message}</div>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Date Formatter
function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Render Status Badge
function renderStatusBadge(status) {
  const normalized = (status || '').toLowerCase().replace(/\s+/g, '-');
  return `<span class="badge badge-${normalized}">${status}</span>`;
}

// Render Priority Badge
function renderPriorityBadge(priority) {
  const normalized = (priority || '').toLowerCase();
  return `<span class="badge badge-${normalized}">${priority}</span>`;
}

// Render Timeline Stepper
function renderTimeline(currentStatus) {
  const statuses = ['Reported', 'Assigned', 'In Progress', 'Resolved'];
  const currentIndex = statuses.indexOf(currentStatus);

  return `
    <div class="timeline-stepper">
      ${statuses.map((status, index) => {
        let stateClass = '';
        if (index === currentIndex) stateClass = 'active';
        else if (index < currentIndex || currentStatus === 'Resolved') stateClass = 'completed';
        
        let icon = index + 1;
        if (index < currentIndex || currentStatus === 'Resolved') icon = '✓';

        return `
          <div class="step ${stateClass}">
            <div class="step-icon">${icon}</div>
            <div class="step-label">${status}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// Smart Feature: Rule-based Keyword Auto-Categorization & Priority Suggestion
function suggestCategoryAndPriority(title, description) {
  const text = `${title} ${description}`.toLowerCase();

  let category = 'Other';
  let priority = 'Normal';
  let reason = '';

  // Priority Keywords
  if (text.includes('spark') || text.includes('fire') || text.includes('burst') || text.includes('gas') || text.includes('short circuit') || text.includes('door lock broken') || text.includes('overflow')) {
    priority = 'Emergency';
    reason = 'High safety risk detected';
  } else if (text.includes('urgent') || text.includes('leak') || text.includes('no water') || text.includes('power cut') || text.includes('stuck')) {
    priority = 'High';
  } else if (text.includes('minor') || text.includes('dust') || text.includes('slow')) {
    priority = 'Low';
  }

  // Category Keywords
  if (text.includes('fan') || text.includes('light') || text.includes('switch') || text.includes('wire') || text.includes('socket') || text.includes('spark') || text.includes('fuse')) {
    category = 'Electrical';
  } else if (text.includes('tap') || text.includes('pipe') || text.includes('drain') || text.includes('sink') || text.includes('flush') || text.includes('leakage')) {
    category = 'Plumbing';
  } else if (text.includes('bed') || text.includes('chair') || text.includes('table') || text.includes('cupboard') || text.includes('desk') || text.includes('door')) {
    category = 'Furniture';
  } else if (text.includes('water') || text.includes('geyser') || text.includes('purifier') || text.includes('cooler')) {
    category = 'Water';
  } else if (text.includes('wifi') || text.includes('wi-fi') || text.includes('internet') || text.includes('router') || text.includes('network')) {
    category = 'Wi-Fi';
  } else if (text.includes('clean') || text.includes('garbage') || text.includes('dustbin') || text.includes('sweep')) {
    category = 'Cleaning';
  } else if (text.includes('bathroom') || text.includes('toilet') || text.includes('shower')) {
    category = 'Bathroom';
  } else if (text.includes('cockroach') || text.includes('rat') || text.includes('bug') || text.includes('mosquito')) {
    category = 'Pest Control';
  } else if (text.includes('food') || text.includes('mess') || text.includes('canteen')) {
    category = 'Mess/Food';
  } else if (text.includes('lock') || text.includes('key') || text.includes('theft') || text.includes('cctv')) {
    category = 'Security';
  }

  return { category, priority, reason };
}

window.showToast = showToast;
window.formatDate = formatDate;
window.renderStatusBadge = renderStatusBadge;
window.renderPriorityBadge = renderPriorityBadge;
window.renderTimeline = renderTimeline;
window.suggestCategoryAndPriority = suggestCategoryAndPriority;
