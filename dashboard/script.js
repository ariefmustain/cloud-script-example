// ===== Live Clock in Feed =====
function updateFeedPulse() {
  const liveBadge = document.querySelector('.live-badge');
  if (liveBadge) {
    const now = new Date();
    liveBadge.title = 'Last updated: ' + now.toLocaleTimeString();
  }
}

// ===== Simulated Running Timer =====
function startRunningTimers() {
  const runningCells = document.querySelectorAll('.runs-table tbody tr');
  runningCells.forEach(row => {
    const statusBadge = row.querySelector('.status-badge.running');
    if (!statusBadge) return;

    const durationCell = row.cells[2];
    const match = durationCell.textContent.match(/(\d+)m\s*(\d+)s/);
    if (!match) return;

    let minutes = parseInt(match[1]);
    let seconds = parseInt(match[2]);

    setInterval(() => {
      seconds++;
      if (seconds >= 60) {
        seconds = 0;
        minutes++;
      }
      durationCell.textContent = minutes + 'm ' + seconds + 's...';
    }, 1000);
  });
}

// ===== Button Interactions =====
function initButtons() {
  document.querySelectorAll('.btn-approve').forEach(btn => {
    btn.addEventListener('click', function () {
      const card = this.closest('.approval-card');
      card.style.opacity = '0.5';
      card.style.pointerEvents = 'none';
      this.textContent = '✓ Approved';
      this.style.background = '#2e7d32';

      // Update pending count
      updatePendingCount(-1);
    });
  });

  document.querySelectorAll('.btn-reject').forEach(btn => {
    btn.addEventListener('click', function () {
      const card = this.closest('.approval-card');
      card.style.opacity = '0.5';
      card.style.pointerEvents = 'none';

      updatePendingCount(-1);
    });
  });

  document.querySelectorAll('.btn-preview').forEach(btn => {
    btn.addEventListener('click', function () {
      const card = this.closest('.approval-card');
      const details = card.querySelector('.approval-changes, .approval-meta');
      if (details) {
        details.classList.toggle('expanded');
      }
    });
  });
}

function updatePendingCount(delta) {
  const badge = document.querySelector('.pending-badge');
  if (badge) {
    const current = parseInt(badge.textContent) || 0;
    const next = Math.max(0, current + delta);
    badge.textContent = next + ' pending';
  }

  // Also update the stat card
  const statCards = document.querySelectorAll('.stat-card');
  statCards.forEach(card => {
    const label = card.querySelector('.stat-label');
    if (label && label.textContent.includes('PENDING')) {
      const value = card.querySelector('.stat-value');
      const current = parseInt(value.textContent) || 0;
      value.textContent = Math.max(0, current + delta);
    }
  });
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  startRunningTimers();
  initButtons();
  setInterval(updateFeedPulse, 5000);
});
