/**
 * PULSE™ SaaS Product Interface — Interactive State, Charts, Filtering & Command Palette
 */

const DATA_BY_RANGE = {
  '7d': {
    mrr: '$21,840',
    mrrDelta: '+6.2%',
    users: '2,418',
    usersDelta: '+3.8%',
    conv: '26.1%',
    bars: [
      { label: 'Mon', value: 2800 },
      { label: 'Tue', value: 3400 },
      { label: 'Wed', value: 3100 },
      { label: 'Thu', value: 3950 },
      { label: 'Fri', value: 4200 },
      { label: 'Sat', value: 2190 },
      { label: 'Sun', value: 2200 },
    ],
  },
  '30d': {
    mrr: '$84,290',
    mrrDelta: '+18.4%',
    users: '2,418',
    usersDelta: '+11.2%',
    conv: '24.6%',
    bars: [
      { label: 'W1', value: 16400 },
      { label: 'W2', value: 19200 },
      { label: 'W3', value: 22100 },
      { label: 'W4', value: 26590 },
    ],
  },
  '90d': {
    mrr: '$241,500',
    mrrDelta: '+31.7%',
    users: '2,890',
    usersDelta: '+24.5%',
    conv: '25.8%',
    bars: [
      { label: 'Sep', value: 68400 },
      { label: 'Oct', value: 81200 },
      { label: 'Nov', value: 91900 },
    ],
  },
};

const ACCOUNTS = [
  { id: 1, name: 'Linearity Labs', plan: 'Enterprise', status: 'active', mrr: 4200, usage: 92 },
  { id: 2, name: 'Verve Cloud', plan: 'Scale', status: 'active', mrr: 1850, usage: 78 },
  { id: 3, name: 'Kova Studio', plan: 'Pro', status: 'trial', mrr: 490, usage: 64 },
  { id: 4, name: 'Nordic Systems', plan: 'Scale', status: 'risk', mrr: 1600, usage: 31 },
  { id: 5, name: 'Synthetix AI', plan: 'Enterprise', status: 'active', mrr: 5400, usage: 88 },
  { id: 6, name: 'Monolith Audio', plan: 'Pro', status: 'trial', mrr: 390, usage: 55 },
];

let state = {
  range: '30d',
  statusFilter: 'all',
  search: '',
  sortKey: 'mrr',
  sortDir: 'desc',
};

const toastEl = document.getElementById('toast');
let toastTimer;

window.showToast = (message) => {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
};

// 1. Render KPI & Interactive Bar Chart
function renderDashboard() {
  const d = DATA_BY_RANGE[state.range];
  document.getElementById('kpi-mrr').textContent = d.mrr;
  document.getElementById('kpi-mrr-delta').textContent = d.mrrDelta;
  document.getElementById('kpi-users').textContent = d.users;
  document.getElementById('kpi-users-delta').textContent = d.usersDelta;
  document.getElementById('kpi-conv').textContent = d.conv;

  const chart = document.getElementById('revenue-chart');
  const maxVal = Math.max(...d.bars.map((b) => b.value));
  chart.innerHTML = d.bars
    .map((b) => {
      const pct = Math.max(16, Math.round((b.value / maxVal) * 100));
      return `
        <div class="chart-col">
          <div class="chart-tooltip font-mono">$${b.value.toLocaleString()}</div>
          <div class="chart-bar" style="height: ${pct}%;"></div>
          <span class="font-mono" style="font-size:11px;color:var(--ink-muted);">${b.label}</span>
        </div>
      `;
    })
    .join('');
}

// 2. Render Accounts Table & Customer Grid
function statusBadgeHTML(status) {
  const map = {
    active: { cls: 'badge-active', label: 'Active' },
    trial: { cls: 'badge-trial', label: 'Trial' },
    risk: { cls: 'badge-risk', label: 'At Risk' },
  };
  const item = map[status] || map.active;
  return `<span class="badge ${item.cls}"><span class="badge-dot"></span>${item.label}</span>`;
}

function renderAccounts() {
  const filtered = ACCOUNTS.filter((acc) => {
    const matchesStatus = state.statusFilter === 'all' || acc.status === state.statusFilter;
    const matchesSearch =
      acc.name.toLowerCase().includes(state.search) || acc.plan.toLowerCase().includes(state.search);
    return matchesStatus && matchesSearch;
  }).sort((a, b) => {
    const valA = a[state.sortKey];
    const valB = b[state.sortKey];
    if (typeof valA === 'number') {
      return state.sortDir === 'asc' ? valA - valB : valB - valA;
    }
    return state.sortDir === 'asc'
      ? String(valA).localeCompare(String(valB))
      : String(valB).localeCompare(String(valA));
  });

  const tbody = document.getElementById('accounts-tbody');
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);padding:28px;">No matching workspaces found.</td></tr>`;
  } else {
    tbody.innerHTML = filtered
      .map(
        (acc) => `
        <tr data-account-id="${acc.id}">
          <td style="font-weight:600;">${acc.name}</td>
          <td style="color:var(--ink-secondary);">${acc.plan}</td>
          <td>${statusBadgeHTML(acc.status)}</td>
          <td class="font-mono" style="font-weight:600;">$${acc.mrr.toLocaleString()}</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px;">
              <div style="width:68px;height:6px;border-radius:999px;background:var(--bg-elevated);overflow:hidden;">
                <div style="width:${acc.usage}%;height:100%;background:var(--accent);"></div>
              </div>
              <span class="font-mono" style="font-size:11.5px;color:var(--ink-secondary);">${acc.usage}%</span>
            </div>
          </td>
        </tr>
      `
      )
      .join('');
  }

  tbody.querySelectorAll('tr[data-account-id]').forEach((row) => {
    row.addEventListener('click', () => openDrawer(Number(row.dataset.accountId)));
  });

  const grid = document.getElementById('customers-cards-grid');
  if (grid) {
    grid.innerHTML = ACCOUNTS.map(
      (acc) => `
      <div class="card" style="padding:18px;cursor:pointer;" onclick="openDrawer(${acc.id})">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="font-size:14px;">${acc.name}</strong>
          ${statusBadgeHTML(acc.status)}
        </div>
        <div style="font-size:12px;color:var(--ink-secondary);margin-bottom:12px;">${acc.plan} Plan</div>
        <div class="font-mono" style="font-size:18px;font-weight:700;">$${acc.mrr.toLocaleString()}/mo</div>
      </div>
    `
    ).join('');
  }
}

// 3. Slide-Over Inspector Drawer
const drawer = document.getElementById('inspector-drawer');
window.openDrawer = (id) => {
  const acc = ACCOUNTS.find((a) => a.id === id);
  if (!acc || !drawer) return;
  document.getElementById('drawer-title').textContent = acc.name;
  document.getElementById('drawer-plan').textContent = `${acc.plan} Tier · Workspace #0${acc.id}`;
  document.getElementById('drawer-badge').innerHTML = statusBadgeHTML(acc.status);
  document.getElementById('drawer-mrr').textContent = `$${acc.mrr.toLocaleString()}`;
  document.getElementById('drawer-usage').textContent = `${acc.usage}%`;
  document.getElementById('drawer-bar').style.width = `${acc.usage}%`;
  drawer.classList.add('is-open');
};

const closeDrawer = () => drawer?.classList.remove('is-open');
document.getElementById('drawer-close')?.addEventListener('click', closeDrawer);
document.getElementById('drawer-close-secondary')?.addEventListener('click', closeDrawer);
drawer?.addEventListener('click', (e) => {
  if (e.target === drawer) closeDrawer();
});
document.getElementById('drawer-ping-btn')?.addEventListener('click', () => {
  showToast('Check-in message queued for workspace owner');
  closeDrawer();
});

// 4. Theme Toggle
const themeBtn = document.getElementById('theme-toggle');
const toggleTheme = () => {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  document.getElementById('theme-icon').textContent = next === 'dark' ? '☀' : '☾';
  document.getElementById('theme-label').textContent = next === 'dark' ? 'Light' : 'Dark';
  showToast(`Switched to ${next} mode`);
};
themeBtn?.addEventListener('click', toggleTheme);

// 5. View Switcher
const viewTitles = {
  overview: 'Product Overview',
  customers: 'Customers Directory',
  components: 'Figma Component System',
};

function switchView(view) {
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.style.display = sec.id === `view-${view}` ? 'block' : 'none';
  });
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === view);
  });
  document.getElementById('view-title').textContent = viewTitles[view] || 'Overview';
  closeMobileSidebar();
}

document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

// 6. Filters, Sorting & Switches
document.querySelectorAll('[data-range]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-range]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    state.range = btn.dataset.range;
    renderDashboard();
  });
});

document.querySelectorAll('[data-status]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-status]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    state.statusFilter = btn.dataset.status;
    renderAccounts();
  });
});

document.getElementById('table-search')?.addEventListener('input', (e) => {
  state.search = e.target.value.trim().toLowerCase();
  renderAccounts();
});

document.querySelectorAll('th.sortable').forEach((th) => {
  th.addEventListener('click', () => {
    const key = th.dataset.sort;
    state.sortDir = state.sortKey === key && state.sortDir === 'desc' ? 'asc' : 'desc';
    state.sortKey = key;
    renderAccounts();
  });
});

document.querySelectorAll('.switch').forEach((sw) => {
  sw.addEventListener('click', () => {
    sw.classList.toggle('is-on');
    if (sw.dataset.switch === 'density') {
      document.querySelectorAll('#accounts-table td').forEach((td) => {
        td.style.padding = sw.classList.contains('is-on') ? '8px 16px' : '14px 16px';
      });
    }
    showToast(`${sw.dataset.switch} ${sw.classList.contains('is-on') ? 'enabled' : 'disabled'}`);
  });
});

// 7. Copy Design Tokens & Export CSV
document.getElementById('copy-tokens-btn')?.addEventListener('click', async () => {
  const tokens = `:root { --accent: #8b5cf6; --bg-app: #08090d; --bg-surface: #11131b; --radius-lg: 14px; }`;
  try {
    await navigator.clipboard.writeText(tokens);
  } catch {}
  showToast('CSS Design Tokens copied to clipboard');
});

document.getElementById('export-btn')?.addEventListener('click', () => {
  showToast(`Exported ${ACCOUNTS.length} workspaces (${state.range.toUpperCase()}) to CSV`);
});

// 8. Command Palette (⌘K / Ctrl+K)
const cmdModal = document.getElementById('cmd-modal');
const cmdInput = document.getElementById('cmd-input');
const cmdList = document.getElementById('cmd-list');

const COMMANDS = [
  { label: 'Go to Overview', hint: 'View', action: () => switchView('overview') },
  { label: 'Go to Customers Directory', hint: 'View', action: () => switchView('customers') },
  { label: 'Open Figma Component Library', hint: 'View', action: () => switchView('components') },
  { label: 'Toggle Dark / Light Theme', hint: 'Appearance', action: toggleTheme },
  { label: 'Copy CSS Design Tokens', hint: 'Clipboard', action: () => document.getElementById('copy-tokens-btn')?.click() },
];

function renderCommands(filter = '') {
  const q = filter.trim().toLowerCase();
  const items = COMMANDS.filter((c) => c.label.toLowerCase().includes(q));
  cmdList.innerHTML = items
    .map(
      (c, i) => `
      <button type="button" data-cmd-idx="${i}" class="nav-item" style="justify-content:space-between;">
        <span>${c.label}</span>
        <span class="font-mono" style="font-size:11px;color:var(--ink-muted);">${c.hint}</span>
      </button>
    `
    )
    .join('');

  cmdList.querySelectorAll('button[data-cmd-idx]').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      items[idx].action();
      closeCmd();
    });
  });
}

const openCmd = () => {
  cmdModal?.classList.add('is-open');
  renderCommands();
  setTimeout(() => cmdInput?.focus(), 40);
};
const closeCmd = () => {
  cmdModal?.classList.remove('is-open');
  if (cmdInput) cmdInput.value = '';
};

document.getElementById('cmd-trigger')?.addEventListener('click', openCmd);
cmdInput?.addEventListener('input', (e) => renderCommands(e.target.value));
cmdModal?.addEventListener('click', (e) => {
  if (e.target === cmdModal) closeCmd();
});

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cmdModal?.classList.contains('is-open') ? closeCmd() : openCmd();
  } else if (e.key === 'Escape') {
    closeCmd();
    closeDrawer();
  }
});

// 9. Mobile Sidebar Drawer
const sidebar = document.getElementById('sidebar');
const backdrop = document.getElementById('sidebar-backdrop');
const mobileNavBtn = document.getElementById('mobile-nav-btn');

function updateMobileBtn() {
  if (mobileNavBtn) {
    mobileNavBtn.style.display = window.innerWidth <= 960 ? 'inline-flex' : 'none';
  }
}
function closeMobileSidebar() {
  sidebar?.classList.remove('is-open');
  backdrop?.classList.remove('is-open');
}

mobileNavBtn?.addEventListener('click', () => {
  sidebar?.classList.add('is-open');
  backdrop?.classList.add('is-open');
});
backdrop?.addEventListener('click', closeMobileSidebar);
window.addEventListener('resize', updateMobileBtn);

// Initialize
updateMobileBtn();
renderDashboard();
renderAccounts();
