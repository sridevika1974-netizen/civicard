(() => {
  const { citizen, categories, services, notices, initialRequests } = window.CIVICARD_DATA;
  const { renderIdCard } = window.CIVICARD_COMPONENTS;
  const auth = window.CIVICARD_AUTH;

  const SAVED_KEY = 'civicard_saved';
  const RECENT_KEY = 'civicard_recent';
  const REMINDERS_KEY = 'civicard_reminders';
  function loadJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    } catch (_) {
      return fallback;
    }
  }
  function loadSavedIds() {
    return loadJson(SAVED_KEY, []);
  }
  function saveIds(ids) {
    localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  }

  const state = {
    tab: 'card',
    flipped: false,
    category: 'All',
    searchQuery: '',
    savedIds: loadSavedIds(),
    recentIds: loadJson(RECENT_KEY, []),
    reminders: loadJson(REMINDERS_KEY, [
      { id: 'rem-1', title: 'Link Aadhaar with PAN before deadline', date: 'Jan 15, 2027', done: false }
    ]),
    unreadNotifications: true,
    requests: [...initialRequests]
  };

  function trackRecent(serviceId) {
    state.recentIds = [serviceId, ...state.recentIds.filter((id) => id !== serviceId)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(state.recentIds));
  }

  function saveReminders() {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(state.reminders));
  }

  function toggleSaved(serviceId) {
    const idx = state.savedIds.indexOf(serviceId);
    const svc = services.find((s) => s.id === serviceId);
    const label = svc ? svc.title : 'Service';
    if (idx === -1) {
      state.savedIds.push(serviceId);
      saveIds(state.savedIds);
      showToast(`Saved ${label} for later`);
      return true;
    }
    state.savedIds.splice(idx, 1);
    saveIds(state.savedIds);
    showToast(`Removed ${label} from saved`);
    return false;
  }

  const mainEl = document.getElementById('app-main');
  const subtitleEl = document.getElementById('header-subtitle');
  const modalRoot = document.getElementById('modal-root');
  const toastEl = document.getElementById('toast');
  const navItems = document.querySelectorAll('.nav-item');

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  function closeModal() {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
  }

  function openModal(title, bodyHtml) {
    modalRoot.innerHTML = `
      <div class="modal-sheet">
        <div class="modal-header">
          <h2 class="section-title">${title}</h2>
          <button class="modal-close" id="modal-close-btn" aria-label="Close">×</button>
        </div>
        ${bodyHtml}
      </div>
    `;
    modalRoot.classList.remove('hidden');
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    modalRoot.onclick = (e) => {
      if (e.target === modalRoot) closeModal();
    };
  }

  function openServiceDetail(service) {
    if (!service) return;
    trackRecent(service.id);
    if (service.details) {
      subtitleEl.textContent = service.title;
      const d = service.details;
      mainEl.innerHTML = `
        <button type="button" class="link-btn" id="btn-back-service" style="align-self:flex-start;">← Back</button>

        <div class="panel" style="background:linear-gradient(135deg,#eff6ff 0%,#ede9fe 100%);border-color:rgba(147,197,253,0.6);">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="service-icon" style="width:48px;height:48px;font-size:1.5rem;background:#fff;">${service.icon}</div>
            <div class="panel-info">
              <h3 style="font-size:1.1rem;">${service.title}</h3>
              <p>${service.fee} · ${service.time}</p>
            </div>
          </div>
          <span class="pill info">${service.category}</span>
        </div>

        <div class="panel" style="flex-direction:column;align-items:flex-start;gap:6px;">
          <h3 class="section-title">Purpose</h3>
          <p style="font-size:0.84rem;color:var(--text-secondary);line-height:1.5;">${d.purpose}</p>
        </div>

        <div class="panel" style="flex-direction:column;align-items:flex-start;gap:8px;">
          <h3 class="section-title">Eligibility</h3>
          <ul style="padding-left:18px;font-size:0.82rem;color:var(--text-secondary);line-height:1.5;display:flex;flex-direction:column;gap:4px;">
            ${d.eligibility.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>

        <div class="panel" style="flex-direction:column;align-items:flex-start;gap:8px;">
          <h3 class="section-title">Required Documents</h3>
          <ul style="padding-left:18px;font-size:0.82rem;color:var(--text-secondary);line-height:1.5;display:flex;flex-direction:column;gap:4px;">
            ${d.documents.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>

        <div class="panel" style="flex-direction:column;align-items:flex-start;gap:8px;">
          <h3 class="section-title">Application Steps</h3>
          <ol style="padding-left:18px;font-size:0.82rem;color:var(--text-secondary);line-height:1.5;display:flex;flex-direction:column;gap:6px;">
            ${d.steps.map((item) => `<li>${item}</li>`).join('')}
          </ol>
        </div>

        <div class="panel" style="flex-direction:column;align-items:flex-start;gap:8px;">
          <h3 class="section-title">Official Links</h3>
          <div style="display:flex;flex-direction:column;gap:8px;width:100%;">
            ${d.links
              .map(
                (l) =>
                  `<a href="${l.url}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="text-align:center;text-decoration:none;color:var(--primary-deep);">🔗 ${l.label}</a>`
              )
              .join('')}
          </div>
        </div>

        <button type="button" class="btn-secondary" id="btn-save-detail">
          ${state.savedIds.includes(service.id) ? '★ Saved for Later (Remove)' : '☆ Save / Bookmark for Later'}
        </button>
        <button type="button" class="btn-primary" id="btn-apply-detail">Apply / Start ${service.title}</button>
      `;
      document.getElementById('btn-back-service').addEventListener('click', () => switchTab(state.tab));
      document.getElementById('btn-save-detail').addEventListener('click', (e) => {
        const saved = toggleSaved(service.id);
        e.currentTarget.textContent = saved ? '★ Saved for Later (Remove)' : '☆ Save / Bookmark for Later';
      });
      document.getElementById('btn-apply-detail').addEventListener('click', () => {
        state.requests.unshift({
          id: `REQ-${1043 + state.requests.length}`,
          title: `${service.title} Application`,
          category: service.category,
          date: 'Just now',
          status: 'Submitted',
          tone: 'info'
        });
        showToast(`${service.title} request submitted`);
        switchTab('requests');
      });
      return;
    }

    openModal(
      `${service.icon} ${service.title}`,
      `
        <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:14px;">${service.desc}</p>
        <div class="list" style="margin-bottom:16px;">
          <div class="panel">
            <div class="panel-info"><h3>Category</h3><p>${service.category}</p></div>
            <span class="pill info">${service.fee || 'Free'}</span>
          </div>
          <div class="panel">
            <div class="panel-info"><h3>Processing Time</h3><p>${service.time || 'Standard'}</p></div>
          </div>
          <div class="panel">
            <div class="panel-info"><h3>Required Documents</h3><p>${service.docs || 'Valid Citizen ID'}</p></div>
          </div>
        </div>
        <button type="button" class="btn-primary" id="btn-apply-service">Apply / Start ${service.title}</button>
      `
    );
    document.getElementById('btn-apply-service').addEventListener('click', () => {
      state.requests.unshift({
        id: `REQ-${1043 + state.requests.length}`,
        title: `${service.title} Application`,
        category: service.category,
        date: 'Just now',
        status: 'Submitted',
        tone: 'info'
      });
      closeModal();
      showToast(`${service.title} request submitted`);
      switchTab('requests');
    });
  }

  function renderPopularServicesHtml() {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = services.filter((s) => {
      const matchCat = state.category === 'All' || s.category === state.category;
      const matchQ = !q || s.title.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
    if (!filtered.length) {
      return `<div class="panel" style="grid-column:1 / -1;"><div class="panel-info"><h3>No matching services</h3><p>Try another keyword or category.</p></div></div>`;
    }
    return filtered
      .slice(0, 6)
      .map(
        (s) => `
        <button class="service-card" data-service-id="${s.id}">
          <div class="service-icon">${s.icon}</div>
          <h3>${s.title}</h3>
          <p>${s.desc}</p>
        </button>
      `
      )
      .join('');
  }

  function renderCardTab() {
    subtitleEl.textContent = 'Home Dashboard';
    const firstName = (citizen.name || 'Citizen').split(/\s+/)[0];
    mainEl.innerHTML = `
      <div class="welcome-banner">
        <span class="welcome-greeting">Welcome back,</span>
        <h2 class="welcome-title">Hello, ${firstName} 👋</h2>
      </div>

      <div class="search-bar">
        <span aria-hidden="true">🔍</span>
        <input id="home-search" type="search" value="${state.searchQuery}" placeholder="Search civic services, bills, transit..." aria-label="Search services" />
      </div>

      ${renderIdCard(citizen, state.flipped)}

      <div class="section-header">
        <h2 class="section-title">Quick Access</h2>
      </div>
      <div class="quick-grid">
        <button class="quick-btn" data-action="flip">
          <span>🔄</span>
          <span>Show QR</span>
        </button>
        <button class="quick-btn" data-action="copy-id">
          <span>📋</span>
          <span>Copy ID</span>
        </button>
        <button class="quick-btn" data-action="new-request">
          <span>➕</span>
          <span>New Request</span>
        </button>
      </div>

      <div class="section-header">
        <h2 class="section-title">Service Categories</h2>
      </div>
      <div class="chip-row" id="category-chips">
        ${categories
          .map(
            (cat) =>
              `<button type="button" class="category-chip ${state.category === cat ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
          )
          .join('')}
      </div>

      <div class="section-header">
        <h2 class="section-title">Popular Services</h2>
        <button class="link-btn" data-action="go-services">All services →</button>
      </div>
      <div class="popular-grid" id="popular-services-grid">
        ${renderPopularServicesHtml()}
      </div>

      <div class="section-header">
        <h2 class="section-title">Local Notices</h2>
      </div>
      <div class="list">
        ${notices
          .map(
            (n) => `
          <div class="panel">
            <div class="panel-info">
              <h3>${n.title}</h3>
              <p>${n.detail}</p>
              <p style="margin-top:4px;font-size:0.7rem;">${n.date}</p>
            </div>
            <span class="pill ${n.type}">${n.type === 'warning' ? 'Alert' : 'Info'}</span>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    const bindServiceCards = () => {
      mainEl.querySelectorAll('#popular-services-grid .service-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const svc = services.find((s) => s.id === btn.dataset.serviceId);
          openServiceDetail(svc);
        });
      });
    };
    bindServiceCards();

    const searchInput = document.getElementById('home-search');
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      document.getElementById('popular-services-grid').innerHTML = renderPopularServicesHtml();
      bindServiceCards();
    });

    mainEl.querySelectorAll('.category-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.category = chip.dataset.cat;
        mainEl.querySelectorAll('.category-chip').forEach((c) => c.classList.toggle('active', c === chip));
        document.getElementById('popular-services-grid').innerHTML = renderPopularServicesHtml();
        bindServiceCards();
      });
    });

    const cardEl = document.getElementById('citizen-id-card');
    const toggleFlip = () => {
      state.flipped = !state.flipped;
      cardEl.classList.toggle('flipped', state.flipped);
    };
    cardEl.addEventListener('click', toggleFlip);
    cardEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    });

    mainEl.querySelector('[data-action="flip"]').addEventListener('click', toggleFlip);
    mainEl.querySelector('[data-action="copy-id"]').addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(citizen.idNumber).catch(() => {});
      }
      showToast(`Copied ${citizen.idNumber}`);
    });
    mainEl.querySelector('[data-action="new-request"]').addEventListener('click', openNewRequestModal);
    mainEl.querySelector('[data-action="go-services"]').addEventListener('click', () => switchTab('services'));
  }

  function getFilteredServices() {
    const q = state.searchQuery.trim().toLowerCase();
    return services.filter((s) => {
      const matchCat = state.category === 'All' || s.category === state.category;
      const matchQ =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.desc.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.docs && s.docs.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }

  function renderServicesTab() {
    subtitleEl.textContent = 'Citizen Services';
    const filtered = getFilteredServices();
    mainEl.innerHTML = `
      <div class="search-bar">
        <span aria-hidden="true">🔍</span>
        <input id="services-search" type="search" value="${state.searchQuery}" placeholder="Search Aadhaar, PAN, Voter ID, schemes..." aria-label="Search all government services" />
        ${state.searchQuery ? `<button type="button" class="link-btn" id="btn-clear-search">Clear</button>` : ''}
      </div>

      <div class="chip-row" id="services-category-chips">
        ${categories
          .map(
            (cat) =>
              `<button type="button" class="category-chip ${state.category === cat ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
          )
          .join('')}
      </div>

      <div class="section-header">
        <h2 class="section-title">All Services</h2>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="link-btn" id="btn-open-compare">⚖️ Compare</button>
          <span class="pill info" id="services-count">${filtered.length} ${filtered.length === 1 ? 'Result' : 'Results'}</span>
        </div>
      </div>

      <div class="services-grid" id="all-services-grid">
        ${
          filtered.length
            ? filtered
                .map(
                  (s) => `
          <button class="service-card" data-service-id="${s.id}">
            <div class="service-icon">${s.icon}</div>
            <h3>${s.title}</h3>
            <p>${s.desc}</p>
          </button>
        `
                )
                .join('')
            : `<div class="panel" style="grid-column:1 / -1;flex-direction:column;align-items:flex-start;gap:8px;">
                <div class="panel-info"><h3>No services found</h3><p>No government services match your search or selected category.</p></div>
                <button type="button" class="link-btn" id="btn-reset-filters">Reset search &amp; filters</button>
              </div>`
        }
      </div>
    `;

    const bindAllCards = () => {
      mainEl.querySelectorAll('#all-services-grid .service-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const svc = services.find((s) => s.id === btn.dataset.serviceId);
          openServiceDetail(svc);
        });
      });
      const resetBtn = document.getElementById('btn-reset-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.searchQuery = '';
          state.category = 'All';
          renderServicesTab();
        });
      }
    };
    bindAllCards();

    const searchInput = document.getElementById('services-search');
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      const list = getFilteredServices();
      document.getElementById('services-count').textContent = `${list.length} ${list.length === 1 ? 'Result' : 'Results'}`;
      document.getElementById('all-services-grid').innerHTML = list.length
        ? list
            .map(
              (s) => `
          <button class="service-card" data-service-id="${s.id}">
            <div class="service-icon">${s.icon}</div>
            <h3>${s.title}</h3>
            <p>${s.desc}</p>
          </button>
        `
            )
            .join('')
        : `<div class="panel" style="grid-column:1 / -1;flex-direction:column;align-items:flex-start;gap:8px;">
            <div class="panel-info"><h3>No services found</h3><p>No government services match your search or selected category.</p></div>
            <button type="button" class="link-btn" id="btn-reset-filters">Reset search &amp; filters</button>
          </div>`;
      bindAllCards();
    });

    const clearBtn = document.getElementById('btn-clear-search');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.searchQuery = '';
        renderServicesTab();
      });
    }

    mainEl.querySelectorAll('#services-category-chips .category-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.category = chip.dataset.cat;
        renderServicesTab();
      });
    });

    const compareBtn = document.getElementById('btn-open-compare');
    if (compareBtn) {
      compareBtn.addEventListener('click', () => openCompareView('aadhaar', 'pan'));
    }
  }

  function openCompareView(idA = 'aadhaar', idB = 'pan') {
    subtitleEl.textContent = 'Compare Services';
    const svcA = services.find((s) => s.id === idA) || services[0];
    const svcB = services.find((s) => s.id === idB) || services[1];
    const optionsHtml = (selectedId) =>
      services
        .map((s) => `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>${s.icon} ${s.title}</option>`)
        .join('');

    const eligA = svcA.details ? svcA.details.eligibility[0] : 'Eligible Indian citizens / residents';
    const eligB = svcB.details ? svcB.details.eligibility[0] : 'Eligible Indian citizens / residents';
    const docsA = svcA.details ? svcA.details.documents.slice(0, 2).join('; ') : (svcA.docs || 'Valid Citizen ID');
    const docsB = svcB.details ? svcB.details.documents.slice(0, 2).join('; ') : (svcB.docs || 'Valid Citizen ID');
    const procA = svcA.details ? `${svcA.details.steps[0]} → ${svcA.details.steps[svcA.details.steps.length - 1]}` : 'Apply online via CiviCard or municipal desk.';
    const procB = svcB.details ? `${svcB.details.steps[0]} → ${svcB.details.steps[svcB.details.steps.length - 1]}` : 'Apply online via CiviCard or municipal desk.';
    const diffFee = svcA.fee === svcB.fee ? `Same fee (${svcA.fee})` : `${svcA.title} (${svcA.fee}) vs ${svcB.title} (${svcB.fee})`;
    const diffTime = svcA.time === svcB.time ? `Same timeline (${svcA.time})` : `${svcA.title} (${svcA.time}) vs ${svcB.title} (${svcB.time})`;

    mainEl.innerHTML = `
      <button type="button" class="link-btn" id="btn-back-compare" style="align-self:flex-start;">← Back to Services</button>

      <div class="panel" style="flex-direction:column;align-items:stretch;gap:12px;">
        <h2 class="section-title">Select Two Services to Compare</h2>
        <div class="field" style="margin-bottom:0;">
          <label for="compare-a">Service 1</label>
          <select id="compare-a">${optionsHtml(svcA.id)}</select>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label for="compare-b">Service 2</label>
          <select id="compare-b">${optionsHtml(svcB.id)}</select>
        </div>
      </div>

      <div class="compare-table-wrap">
        <table class="compare-table" aria-label="Service Comparison Table">
          <thead>
            <tr>
              <th>Criteria</th>
              <th>${svcA.icon} ${svcA.title}</th>
              <th>${svcB.icon} ${svcB.title}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="compare-label">Category</td>
              <td>${svcA.category}</td>
              <td>${svcB.category}</td>
            </tr>
            <tr>
              <td class="compare-label">Fee</td>
              <td>${svcA.fee || 'Free'}</td>
              <td>${svcB.fee || 'Free'}</td>
            </tr>
            <tr>
              <td class="compare-label">Processing Time</td>
              <td>${svcA.time || 'Standard'}</td>
              <td>${svcB.time || 'Standard'}</td>
            </tr>
            <tr>
              <td class="compare-label">Eligibility</td>
              <td>${eligA}</td>
              <td>${eligB}</td>
            </tr>
            <tr>
              <td class="compare-label">Required Documents</td>
              <td>${docsA}</td>
              <td>${docsB}</td>
            </tr>
            <tr>
              <td class="compare-label">Application Procedure</td>
              <td>${procA}</td>
              <td>${procB}</td>
            </tr>
            <tr>
              <td class="compare-label">Key Differences</td>
              <td colspan="2"><strong>Fee:</strong> ${diffFee}<br/><strong>Timeline:</strong> ${diffTime}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <button type="button" class="btn-secondary" style="padding:10px;font-size:0.78rem;" id="btn-view-a">View ${svcA.title}</button>
        <button type="button" class="btn-secondary" style="padding:10px;font-size:0.78rem;" id="btn-view-b">View ${svcB.title}</button>
      </div>
    `;

    document.getElementById('btn-back-compare').addEventListener('click', () => renderServicesTab());
    const selA = document.getElementById('compare-a');
    const selB = document.getElementById('compare-b');
    const refresh = () => openCompareView(selA.value, selB.value);
    selA.addEventListener('change', refresh);
    selB.addEventListener('change', refresh);
    document.getElementById('btn-view-a').addEventListener('click', () => openServiceDetail(svcA));
    document.getElementById('btn-view-b').addEventListener('click', () => openServiceDetail(svcB));
  }

  function openNewRequestModal() {
    openModal(
      'Submit Civic Request',
      `
        <form id="request-form">
          <div class="field">
            <label for="req-title">Issue Title</label>
            <input id="req-title" type="text" placeholder="e.g., Park bench repair" required />
          </div>
          <div class="field">
            <label for="req-cat">Category</label>
            <select id="req-cat">
              <option>Public Works</option>
              <option>Sanitation</option>
              <option>Identity</option>
              <option>Utilities</option>
            </select>
          </div>
          <button type="submit" class="btn-primary">Submit Request</button>
        </form>
      `
    );

    document.getElementById('request-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('req-title').value.trim();
      const category = document.getElementById('req-cat').value;
      if (!title) return;
      state.requests.unshift({
        id: `REQ-${1043 + state.requests.length}`,
        title,
        category,
        date: 'Just now',
        status: 'Submitted',
        tone: 'info'
      });
      closeModal();
      showToast('Request submitted successfully');
      if (state.tab === 'requests') renderRequestsTab();
    });
  }

  function openNewReminderModal() {
    openModal(
      'Add Reminder',
      `
        <form id="reminder-form">
          <div class="field">
            <label for="rem-title">Reminder Title</label>
            <input id="rem-title" type="text" placeholder="e.g., Renew Passport appointment" required />
          </div>
          <div class="field">
            <label for="rem-date">Due Date</label>
            <input id="rem-date" type="date" required />
          </div>
          <button type="submit" class="btn-primary">Save Reminder</button>
        </form>
      `
    );
    document.getElementById('reminder-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('rem-title').value.trim();
      const date = document.getElementById('rem-date').value || 'Upcoming';
      if (!title) return;
      state.reminders.unshift({ id: `rem-${Date.now()}`, title, date, done: false });
      saveReminders();
      closeModal();
      showToast('Reminder added');
      renderRequestsTab();
    });
  }

  function renderRequestsTab() {
    subtitleEl.textContent = 'Track Requests';
    const recentServices = state.recentIds
      .map((id) => services.find((s) => s.id === id))
      .filter(Boolean);
    mainEl.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">My Requests</h2>
        <button class="link-btn" id="btn-add-req">+ New</button>
      </div>
      <div class="list">
        ${state.requests
          .map(
            (r, idx) => `
          <div class="panel" style="flex-direction:column;align-items:stretch;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div class="panel-info">
                <h3>${r.title}</h3>
                <p>${r.id} · ${r.category} · ${r.date}</p>
              </div>
              <span class="pill ${r.tone}">${r.status}</span>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="button" class="link-btn" data-followup-idx="${idx}">Send Follow-Up →</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button class="btn-primary" id="btn-create-req-bottom">Submit New Civic Request</button>

      <div class="section-header">
        <h2 class="section-title">Reminders</h2>
        <button class="link-btn" id="btn-add-rem">+ Add</button>
      </div>
      <div class="list">
        ${
          state.reminders.length
            ? state.reminders
                .map(
                  (rem) => `
          <div class="panel">
            <div class="panel-info">
              <h3 style="${rem.done ? 'text-decoration:line-through;opacity:0.6;' : ''}">${rem.title}</h3>
              <p>Due: ${rem.date}</p>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="link-btn" data-toggle-rem="${rem.id}">${rem.done ? 'Undo' : 'Done'}</button>
              <button type="button" class="link-btn" style="color:#dc2626;" data-del-rem="${rem.id}">×</button>
            </div>
          </div>
        `
                )
                .join('')
            : `<div class="panel"><div class="panel-info"><h3>No reminders set</h3><p>Add a reminder for renewals or deadlines.</p></div></div>`
        }
      </div>

      <div class="section-header">
        <h2 class="section-title">Recently Viewed Services</h2>
      </div>
      <div class="list">
        ${
          recentServices.length
            ? recentServices
                .map(
                  (s) => `
          <div class="panel">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:1.25rem;">${s.icon}</span>
              <div class="panel-info"><h3>${s.title}</h3><p>${s.category}</p></div>
            </div>
            <button type="button" class="link-btn" data-open-recent="${s.id}">Open</button>
          </div>
        `
                )
                .join('')
            : `<div class="panel"><div class="panel-info"><h3>No recent activity</h3><p>Services you view will appear here.</p></div></div>`
        }
      </div>
    `;
    document.getElementById('btn-add-req').addEventListener('click', openNewRequestModal);
    document.getElementById('btn-create-req-bottom').addEventListener('click', openNewRequestModal);
    document.getElementById('btn-add-rem').addEventListener('click', openNewReminderModal);

    mainEl.querySelectorAll('[data-followup-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const req = state.requests[Number(btn.dataset.followupIdx)];
        if (!req) return;
        req.status = 'Follow-Up Sent';
        req.tone = 'info';
        showToast(`Follow-up sent for ${req.id}`);
        renderRequestsTab();
      });
    });

    mainEl.querySelectorAll('[data-toggle-rem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rem = state.reminders.find((r) => r.id === btn.dataset.toggleRem);
        if (rem) rem.done = !rem.done;
        saveReminders();
        renderRequestsTab();
      });
    });

    mainEl.querySelectorAll('[data-del-rem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reminders = state.reminders.filter((r) => r.id !== btn.dataset.delRem);
        saveReminders();
        renderRequestsTab();
      });
    });

    mainEl.querySelectorAll('[data-open-recent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const svc = services.find((s) => s.id === btn.dataset.openRecent);
        openServiceDetail(svc);
      });
    });
  }

  function renderProfileTab() {
    subtitleEl.textContent = 'Citizen Profile';
    const savedServices = state.savedIds
      .map((id) => services.find((s) => s.id === id))
      .filter(Boolean);
    const avatarHtml = citizen.photo
      ? `<img src="${citizen.photo}" alt="${citizen.name}" style="width:56px;height:56px;border-radius:16px;object-fit:cover;flex-shrink:0;" />`
      : `<div class="avatar">${citizen.initials}</div>`;
    mainEl.innerHTML = `
      <div class="panel">
        <div style="display:flex;align-items:center;gap:12px;">
          ${avatarHtml}
          <div class="panel-info">
            <h3>${citizen.name}</h3>
            <p>${citizen.idNumber}</p>
            <p>${citizen.ward}</p>
          </div>
        </div>
        <button type="button" class="link-btn" id="btn-edit-profile">Edit</button>
      </div>
      <label class="btn-secondary" style="text-align:center;cursor:pointer;display:block;">
        📷 Change Profile Photo
        <input type="file" id="profile-photo-input" accept="image/*" style="display:none;" />
      </label>

      <div class="section-header">
        <h2 class="section-title">Saved Services (View Later)</h2>
        <span class="pill info">${savedServices.length} Saved</span>
      </div>
      <div class="list">
        ${
          savedServices.length
            ? savedServices
                .map(
                  (s) => `
          <div class="panel">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:1.3rem;">${s.icon}</span>
              <div class="panel-info">
                <h3>${s.title}</h3>
                <p>${s.category} · ${s.fee || 'Free'}</p>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="link-btn" data-open-saved="${s.id}">View</button>
              <button type="button" class="link-btn" style="color:#dc2626;" data-remove-saved="${s.id}">Remove</button>
            </div>
          </div>
        `
                )
                .join('')
            : `<div class="panel"><div class="panel-info"><h3>No saved services yet</h3><p>Open any service and tap Save / Bookmark for Later.</p></div></div>`
        }
      </div>

      <div class="list">
        <div class="panel">
          <div class="panel-info">
            <h3>Email</h3>
            <p>${citizen.email}</p>
          </div>
        </div>
        <div class="panel">
          <div class="panel-info">
            <h3>Phone</h3>
            <p>${citizen.phone}</p>
          </div>
        </div>
        <div class="panel">
          <div class="panel-info">
            <h3>Blood Group</h3>
            <p>${citizen.bloodGroup}</p>
          </div>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">Support &amp; Information</h2>
      </div>
      <div class="list">
        <button type="button" class="panel" data-info-page="help" style="width:100%;text-align:left;cursor:pointer;">
          <div class="panel-info"><h3>❓ Help</h3><p>Quick guide to using CiviCard</p></div>
          <span>→</span>
        </button>
        <button type="button" class="panel" data-info-page="faq" style="width:100%;text-align:left;cursor:pointer;">
          <div class="panel-info"><h3>💬 FAQ</h3><p>Frequently asked questions</p></div>
          <span>→</span>
        </button>
        <button type="button" class="panel" data-info-page="contact" style="width:100%;text-align:left;cursor:pointer;">
          <div class="panel-info"><h3>📩 Contact Us</h3><p>Send feedback or support request</p></div>
          <span>→</span>
        </button>
        <button type="button" class="panel" data-info-page="about" style="width:100%;text-align:left;cursor:pointer;">
          <div class="panel-info"><h3>ℹ️ About Us</h3><p>About CiviCard &amp; version info</p></div>
          <span>→</span>
        </button>
        <button type="button" class="panel" data-info-page="privacy" style="width:100%;text-align:left;cursor:pointer;">
          <div class="panel-info"><h3>🔒 Privacy Policy</h3><p>Data security &amp; local storage</p></div>
          <span>→</span>
        </button>
      </div>

      <div class="section-header">
        <h2 class="section-title">Preferences</h2>
      </div>
      <div class="panel" style="flex-direction:column;align-items:stretch;gap:12px;">
        <div class="field" style="margin-bottom:0;">
          <label for="pref-theme">Theme</label>
          <select id="pref-theme">
            <option value="light" ${!document.body.classList.contains('theme-dark') ? 'selected' : ''}>Light (White, Pastel Blue &amp; Lavender)</option>
            <option value="dark" ${document.body.classList.contains('theme-dark') ? 'selected' : ''}>Soft Dark</option>
          </select>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label for="pref-lang">Language</label>
          <select id="pref-lang">
            <option value="en" ${(localStorage.getItem('civicard_lang') || 'en') === 'en' ? 'selected' : ''}>English</option>
            <option value="ta" ${localStorage.getItem('civicard_lang') === 'ta' ? 'selected' : ''}>தமிழ் (Tamil)</option>
            <option value="hi" ${localStorage.getItem('civicard_lang') === 'hi' ? 'selected' : ''}>हिन्दी (Hindi)</option>
          </select>
        </div>
      </div>

      <button class="btn-secondary" id="btn-download-summary">Download Digital Card Summary</button>
      <button class="btn-secondary" id="btn-replay-onboarding">View App Tour (Onboarding)</button>
      <button class="btn-secondary" id="btn-sign-out" style="color:#dc2626;">Sign Out</button>
    `;
    document.getElementById('btn-download-summary').addEventListener('click', () => {
      showToast('Digital card summary saved offline');
    });
    document.getElementById('profile-photo-input').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        citizen.photo = reader.result;
        localStorage.setItem(
          'civicard_user',
          JSON.stringify({ name: citizen.name, email: citizen.email, phone: citizen.phone, ward: citizen.ward, bloodGroup: citizen.bloodGroup, photo: citizen.photo })
        );
        renderProfileTab();
        showToast('Profile photo updated');
      };
      reader.readAsDataURL(file);
    });
    document.getElementById('btn-edit-profile').addEventListener('click', () => {
      openModal(
        'Edit Profile',
        `
          <form id="edit-profile-form" novalidate>
            <div class="field">
              <label for="ep-name">Full Name</label>
              <input id="ep-name" type="text" value="${citizen.name}" required />
            </div>
            <div class="field">
              <label for="ep-email">Email Address</label>
              <input id="ep-email" type="email" value="${citizen.email}" required />
            </div>
            <div class="field">
              <label for="ep-phone">Mobile Number</label>
              <input id="ep-phone" type="tel" value="${citizen.phone}" required />
            </div>
            <div class="field">
              <label for="ep-ward">Ward / Zone</label>
              <input id="ep-ward" type="text" value="${citizen.ward}" />
            </div>
            <div class="field">
              <label for="ep-blood">Blood Group</label>
              <input id="ep-blood" type="text" value="${citizen.bloodGroup}" maxlength="5" />
            </div>
            <button type="submit" class="btn-primary">Save Changes</button>
          </form>
        `
      );
      document.getElementById('edit-profile-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('ep-name').value.trim();
        const email = document.getElementById('ep-email').value.trim();
        const phone = document.getElementById('ep-phone').value.trim();
        const ward = document.getElementById('ep-ward').value.trim();
        const bloodGroup = document.getElementById('ep-blood').value.trim();
        if (!name || !email) {
          showToast('Name and email are required');
          return;
        }
        citizen.name = name;
        citizen.email = email;
        citizen.phone = phone;
        citizen.ward = ward || citizen.ward;
        citizen.bloodGroup = bloodGroup || citizen.bloodGroup;
        citizen.initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
        localStorage.setItem(
          'civicard_user',
          JSON.stringify({ name: citizen.name, email: citizen.email, phone: citizen.phone, ward: citizen.ward, bloodGroup: citizen.bloodGroup, photo: citizen.photo })
        );
        closeModal();
        renderProfileTab();
        showToast('Profile updated successfully');
      });
    });
    document.getElementById('btn-replay-onboarding').addEventListener('click', () => {
      openOnboarding(0);
    });
    document.getElementById('btn-sign-out').addEventListener('click', () => {
      auth.logout();
      openLogin();
      showToast('Signed out & session cleared');
    });
    mainEl.querySelectorAll('[data-open-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const svc = services.find((s) => s.id === btn.dataset.openSaved);
        openServiceDetail(svc);
      });
    });
    mainEl.querySelectorAll('[data-remove-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleSaved(btn.dataset.removeSaved);
        renderProfileTab();
      });
    });
    mainEl.querySelectorAll('[data-info-page]').forEach((btn) => {
      btn.addEventListener('click', () => openInfoPage(btn.dataset.infoPage));
    });
    const prefTheme = document.getElementById('pref-theme');
    if (prefTheme) {
      prefTheme.addEventListener('change', (e) => {
        const dark = e.target.value === 'dark';
        document.body.classList.toggle('theme-dark', dark);
        localStorage.setItem('civicard_theme', e.target.value);
        showToast(`Theme switched to ${dark ? 'Soft Dark' : 'Light'}`);
      });
    }
    const prefLang = document.getElementById('pref-lang');
    if (prefLang) {
      prefLang.addEventListener('change', (e) => {
        localStorage.setItem('civicard_lang', e.target.value);
        const names = { en: 'English', ta: 'Tamil (தமிழ்)', hi: 'Hindi (हिन्दी)' };
        showToast(`Language set to ${names[e.target.value] || 'English'}`);
      });
    }
  }

  function renderSavedTab() {
    subtitleEl.textContent = 'Saved Services';
    const savedServices = state.savedIds
      .map((id) => services.find((s) => s.id === id))
      .filter(Boolean);
    mainEl.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Bookmarked Services</h2>
        <span class="pill info">${savedServices.length} Saved</span>
      </div>
      <div class="list">
        ${
          savedServices.length
            ? savedServices
                .map(
                  (s) => `
          <div class="panel">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:1.35rem;">${s.icon}</span>
              <div class="panel-info">
                <h3>${s.title}</h3>
                <p>${s.category} · ${s.fee || 'Free'} · ${s.time || 'Standard'}</p>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="link-btn" data-open-saved="${s.id}">View</button>
              <button type="button" class="link-btn" style="color:#dc2626;" data-remove-saved="${s.id}">Remove</button>
            </div>
          </div>
        `
                )
                .join('')
            : `<div class="panel" style="flex-direction:column;align-items:flex-start;gap:8px;">
                <div class="panel-info"><h3>No saved services yet</h3><p>Tap Save / Bookmark on any service to keep it here for quick access.</p></div>
                <button type="button" class="link-btn" id="btn-browse-services">Browse Services →</button>
              </div>`
        }
      </div>
      <button type="button" class="btn-secondary" id="btn-view-requests">View My Requests &amp; Reminders</button>
    `;
    mainEl.querySelectorAll('[data-open-saved]').forEach((btn) => {
      btn.addEventListener('click', () => openServiceDetail(services.find((s) => s.id === btn.dataset.openSaved)));
    });
    mainEl.querySelectorAll('[data-remove-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleSaved(btn.dataset.removeSaved);
        renderSavedTab();
      });
    });
    const browseBtn = document.getElementById('btn-browse-services');
    if (browseBtn) browseBtn.addEventListener('click', () => switchTab('services'));
    document.getElementById('btn-view-requests').addEventListener('click', () => renderRequestsTab());
  }

  function openInfoPage(page) {
    const pages = {
      help: {
        title: 'Help & Guide',
        html: `
          <div class="panel" style="flex-direction:column;align-items:flex-start;gap:8px;">
            <h3 class="section-title">Getting Started</h3>
            <p style="font-size:0.84rem;color:var(--text-secondary);line-height:1.5;">
              1. <strong>Card / Home:</strong> Tap your digital ID card to flip and reveal your QR code.<br/>
              2. <strong>Services:</strong> Search and filter Aadhaar, PAN, Voter ID, Passport, and Government Schemes.<br/>
              3. <strong>Compare:</strong> Tap <em>⚖️ Compare</em> on the Services tab to compare any two services side by side.<br/>
              4. <strong>Requests:</strong> Track applications, send follow-ups, set reminders, and view recently opened services.<br/>
              5. <strong>Profile:</strong> Edit your details, upload a photo, and manage saved services.
            </p>
          </div>
        `
      },
      faq: {
        title: 'Frequently Asked Questions',
        html: `
          <div class="panel" style="flex-direction:column;align-items:flex-start;gap:6px;">
            <h3>Is my password stored securely?</h3>
            <p style="font-size:0.82rem;color:var(--text-secondary);">Yes. Passwords are hashed locally with a random salt using SHA-256 via the Web Crypto API.</p>
          </div>
          <div class="panel" style="flex-direction:column;align-items:flex-start;gap:6px;">
            <h3>Does CiviCard work offline?</h3>
            <p style="font-size:0.82rem;color:var(--text-secondary);">Yes. A service worker caches the app shell, and your saved services, reminders, and profile are stored locally.</p>
          </div>
          <div class="panel" style="flex-direction:column;align-items:flex-start;gap:6px;">
            <h3>Are the official links verified?</h3>
            <p style="font-size:0.82rem;color:var(--text-secondary);">All links point directly to official Indian government portals (UIDAI, Income Tax, ECI, Passport Seva, and myScheme).</p>
          </div>
        `
      },
      contact: {
        title: 'Contact Us',
        html: `
          <div class="panel" style="flex-direction:column;align-items:flex-start;gap:6px;">
            <h3>Support Desk</h3>
            <p style="font-size:0.82rem;color:var(--text-secondary);">Email: support@civicard.local<br/>Helpline: 1800-11-2026 (Toll-Free)</p>
          </div>
          <form id="contact-form" class="panel" style="flex-direction:column;align-items:stretch;gap:10px;">
            <div class="field" style="margin-bottom:0;">
              <label for="contact-msg">Your Message</label>
              <textarea id="contact-msg" rows="3" placeholder="How can we help you?" required></textarea>
            </div>
            <button type="submit" class="btn-primary">Send Message</button>
          </form>
        `
      },
      about: {
        title: 'About Us',
        html: `
          <div class="panel" style="flex-direction:column;align-items:flex-start;gap:8px;">
            <h3 class="section-title">CiviCard v1.0</h3>
            <p style="font-size:0.84rem;color:var(--text-secondary);line-height:1.5;">
              CiviCard is a modern, light-themed mobile web app designed to simplify access to essential citizen identity documents and government welfare schemes in one organized place.
            </p>
          </div>
        `
      },
      privacy: {
        title: 'Privacy Policy',
        html: `
          <div class="panel" style="flex-direction:column;align-items:flex-start;gap:8px;">
            <h3 class="section-title">Your Data Stays on Your Device</h3>
            <p style="font-size:0.84rem;color:var(--text-secondary);line-height:1.5;">
              CiviCard stores your profile, saved services, reminders, and authentication session locally in your browser storage. We do not sell, share, or transmit your personal data to third-party servers. You can clear your session anytime via <strong>Sign Out</strong>.
            </p>
          </div>
        `
      }
    };
    const info = pages[page];
    if (!info) return;
    subtitleEl.textContent = info.title;
    mainEl.innerHTML = `
      <button type="button" class="link-btn" id="btn-back-info" style="align-self:flex-start;">← Back to Profile</button>
      <div class="list">${info.html}</div>
    `;
    document.getElementById('btn-back-info').addEventListener('click', () => renderProfileTab());
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Message sent to CiviCard support!');
        renderProfileTab();
      });
    }
  }

  function switchTab(tab) {
    state.tab = tab;
    navItems.forEach((btn) => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
    if (tab === 'card') renderCardTab();
    if (tab === 'services') renderServicesTab();
    if (tab === 'compare') openCompareView('aadhaar', 'pan');
    if (tab === 'saved') renderSavedTab();
    if (tab === 'requests') renderRequestsTab();
    if (tab === 'profile') renderProfileTab();
  }

  if (localStorage.getItem('civicard_theme') === 'dark') {
    document.body.classList.add('theme-dark');
  }

  navItems.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('btn-notifications').addEventListener('click', () => {
    openModal(
      'Notifications',
      `
        ${notices
          .map(
            (n) => `
          <div class="panel" style="margin-bottom:10px;">
            <div class="panel-info">
              <h3>${n.title}</h3>
              <p>${n.detail}</p>
            </div>
          </div>
        `
          )
          .join('')}
        <button type="button" class="btn-secondary" id="btn-mark-all-read">Mark all as read</button>
      `
    );
    document.getElementById('btn-mark-all-read').addEventListener('click', () => {
      state.unreadNotifications = false;
      const dot = document.querySelector('#btn-notifications .badge-dot');
      if (dot) dot.style.display = 'none';
      closeModal();
      showToast('All notifications marked as read');
    });
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const onboardingSlides = [
    {
      icon: '🏛️',
      title: 'Government Services',
      desc: 'Access verified transit passes, health clinics, certificates, libraries, and civic bills in one clean mobile app.',
      visual: `
        <div class="onboarding-mini-grid">
          <div class="onboarding-mini-pill">🚌 Transit</div>
          <div class="onboarding-mini-pill">🏥 Health</div>
          <div class="onboarding-mini-pill">📄 Certs</div>
          <div class="onboarding-mini-pill">📚 Library</div>
        </div>
      `
    },
    {
      icon: '⚖️',
      title: 'Service Comparison',
      desc: 'Compare processing times, fees, and required documents side by side so you always pick the fastest option.',
      visual: `
        <div class="onboarding-compare-row"><span><strong>Standard</strong> · 7 Days</span><span class="pill success">Free</span></div>
        <div class="onboarding-compare-row"><span><strong>Express</strong> · 24 Hours</span><span class="pill info">Fast</span></div>
      `
    },
    {
      icon: '🔖',
      title: 'Saved Services',
      desc: 'Bookmark your frequently used civic services and requests for instant one-tap access anytime, even offline.',
      visual: `
        <div class="onboarding-compare-row"><span>🚌 City Transit Pass</span><span class="pill success">Saved</span></div>
        <div class="onboarding-compare-row"><span>🧾 Water Bill Receipt</span><span class="pill info">Pinned</span></div>
      `
    }
  ];

  const onboardingEl = document.getElementById('onboarding-overlay');
  const onboardingStage = document.getElementById('onboarding-stage');
  const onboardingDots = document.getElementById('onboarding-dots');
  const onboardingNext = document.getElementById('onboarding-next');
  const onboardingSkip = document.getElementById('onboarding-skip');
  let onboardingIndex = 0;

  function renderOnboardingSlide(idx) {
    onboardingIndex = idx;
    const slide = onboardingSlides[idx];
    onboardingStage.innerHTML = `
      <div class="onboarding-visual">
        <div class="onboarding-icon-badge">${slide.icon}</div>
        ${slide.visual}
      </div>
      <h2 class="onboarding-title">${slide.title}</h2>
      <p class="onboarding-desc">${slide.desc}</p>
    `;
    onboardingDots.innerHTML = onboardingSlides
      .map(
        (_, i) =>
          `<button type="button" class="onboarding-dot ${i === idx ? 'active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`
      )
      .join('');
    onboardingDots.querySelectorAll('.onboarding-dot').forEach((dot) => {
      dot.addEventListener('click', () => renderOnboardingSlide(Number(dot.dataset.slide)));
    });
    onboardingNext.textContent = idx === onboardingSlides.length - 1 ? 'Get Started' : 'Next';
  }

  function closeOnboarding() {
    localStorage.setItem('civicard_onboarded', 'true');
    onboardingEl.classList.add('hidden');
    if (!localStorage.getItem('civicard_auth_email')) {
      openLogin();
    }
  }

  function openOnboarding(start = 0) {
    renderOnboardingSlide(start);
    onboardingEl.classList.remove('hidden');
  }

  /* Login Flow */
  const loginEl = document.getElementById('login-overlay');
  const loginForm = document.getElementById('login-form');
  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  const loginEmailErr = document.getElementById('login-email-error');
  const loginPasswordErr = document.getElementById('login-password-error');
  const togglePwdBtn = document.getElementById('toggle-password-btn');
  const forgotPwdBtn = document.getElementById('forgot-password-btn');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function openLogin() {
    if (loginEl) loginEl.classList.remove('hidden');
  }

  function closeLogin() {
    if (loginEl) loginEl.classList.add('hidden');
  }

  function setFieldError(input, errEl, msg) {
    if (msg) {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
      input.classList.add('input-invalid');
    } else {
      errEl.textContent = '';
      errEl.classList.add('hidden');
      input.classList.remove('input-invalid');
    }
  }

  if (togglePwdBtn && loginPassword) {
    togglePwdBtn.addEventListener('click', () => {
      const showing = loginPassword.type === 'text';
      loginPassword.type = showing ? 'password' : 'text';
      togglePwdBtn.textContent = showing ? 'Show' : 'Hide';
      togglePwdBtn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  }

  if (forgotPwdBtn) {
    forgotPwdBtn.addEventListener('click', () => {
      openModal(
        'Reset Password',
        `
          <form id="forgot-form" novalidate>
            <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:12px;">
              Enter your registered email and choose a new password.
            </p>
            <div class="field">
              <label for="reset-email">Email Address</label>
              <input id="reset-email" type="email" value="${loginEmail.value.trim()}" placeholder="name@example.com" required />
              <span class="field-error hidden" id="reset-email-error"></span>
            </div>
            <div class="field">
              <label for="reset-new-password">New Password</label>
              <input id="reset-new-password" type="password" placeholder="At least 6 characters" required />
              <span class="field-error hidden" id="reset-password-error"></span>
            </div>
            <button type="submit" class="btn-primary">Update Password</button>
          </form>
        `
      );
      document.getElementById('forgot-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const resetInput = document.getElementById('reset-email');
        const resetErr = document.getElementById('reset-email-error');
        const pwdInput = document.getElementById('reset-new-password');
        const pwdErr = document.getElementById('reset-password-error');
        const val = resetInput.value.trim();
        const newPwd = pwdInput.value;

        if (!emailRegex.test(val)) {
          setFieldError(resetInput, resetErr, 'Please enter a valid email address.');
          return;
        }
        setFieldError(resetInput, resetErr, '');

        if (newPwd.length < 6) {
          setFieldError(pwdInput, pwdErr, 'Password must be at least 6 characters.');
          return;
        }
        setFieldError(pwdInput, pwdErr, '');

        try {
          await auth.resetPassword(val, newPwd);
          closeModal();
          showToast('Password updated securely. Please sign in.');
        } catch (err) {
          setFieldError(resetInput, resetErr, err.message);
        }
      });
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = loginEmail.value.trim();
      const password = loginPassword.value;
      const remember = document.getElementById('login-remember').checked;
      let valid = true;

      if (!emailRegex.test(email)) {
        setFieldError(loginEmail, loginEmailErr, 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError(loginEmail, loginEmailErr, '');
      }

      if (password.length < 6) {
        setFieldError(loginPassword, loginPasswordErr, 'Password must be at least 6 characters.');
        valid = false;
      } else {
        setFieldError(loginPassword, loginPasswordErr, '');
      }

      if (!valid) return;

      try {
        const session = await auth.login({ email, password, remember });
        applyRegisteredUser(session);
        closeLogin();
        switchTab('card');
        showToast(`Signed in as ${session.name}`);
      } catch (err) {
        setFieldError(loginPassword, loginPasswordErr, err.message);
      }
    });
  }

  /* Registration Flow */
  const registerEl = document.getElementById('register-overlay');
  const registerForm = document.getElementById('register-form');
  const openRegisterBtn = document.getElementById('open-register-btn');
  const backToLoginBtn = document.getElementById('back-to-login-btn');
  const regName = document.getElementById('reg-name');
  const regEmail = document.getElementById('reg-email');
  const regMobile = document.getElementById('reg-mobile');
  const regPassword = document.getElementById('reg-password');
  const regConfirm = document.getElementById('reg-confirm');
  const regTogglePwd = document.getElementById('reg-toggle-password');
  const mobileRegex = /^\d{10}$/;

  function applyRegisteredUser(user) {
    if (!user) return;
    citizen.name = user.name;
    citizen.email = user.email;
    citizen.phone = user.phone;
    if (user.ward) citizen.ward = user.ward;
    if (user.bloodGroup) citizen.bloodGroup = user.bloodGroup;
    if (user.photo) citizen.photo = user.photo;
    citizen.initials = user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
  }

  try {
    const savedUser = JSON.parse(localStorage.getItem('civicard_user') || 'null');
    if (savedUser && savedUser.name) applyRegisteredUser(savedUser);
  } catch (_) {}

  if (openRegisterBtn && registerEl) {
    openRegisterBtn.addEventListener('click', () => {
      closeLogin();
      registerEl.classList.remove('hidden');
    });
  }

  if (backToLoginBtn && registerEl) {
    backToLoginBtn.addEventListener('click', () => {
      registerEl.classList.add('hidden');
      openLogin();
    });
  }

  if (regTogglePwd && regPassword) {
    regTogglePwd.addEventListener('click', () => {
      const showing = regPassword.type === 'text';
      regPassword.type = showing ? 'password' : 'text';
      regTogglePwd.textContent = showing ? 'Show' : 'Hide';
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = regName.value.trim();
      const email = regEmail.value.trim();
      const mobile = regMobile.value.trim();
      const password = regPassword.value;
      const confirm = regConfirm.value;
      let valid = true;

      if (name.length < 2) {
        setFieldError(regName, document.getElementById('reg-name-error'), 'Please enter your full name.');
        valid = false;
      } else {
        setFieldError(regName, document.getElementById('reg-name-error'), '');
      }

      if (!emailRegex.test(email)) {
        setFieldError(regEmail, document.getElementById('reg-email-error'), 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError(regEmail, document.getElementById('reg-email-error'), '');
      }

      if (!mobileRegex.test(mobile)) {
        setFieldError(regMobile, document.getElementById('reg-mobile-error'), 'Enter a valid 10-digit mobile number.');
        valid = false;
      } else {
        setFieldError(regMobile, document.getElementById('reg-mobile-error'), '');
      }

      if (password.length < 6) {
        setFieldError(regPassword, document.getElementById('reg-password-error'), 'Password must be at least 6 characters.');
        valid = false;
      } else {
        setFieldError(regPassword, document.getElementById('reg-password-error'), '');
      }

      if (confirm !== password || !confirm) {
        setFieldError(regConfirm, document.getElementById('reg-confirm-error'), 'Passwords do not match.');
        valid = false;
      } else {
        setFieldError(regConfirm, document.getElementById('reg-confirm-error'), '');
      }

      if (!valid) return;

      try {
        const session = await auth.register({ name, email, phone: `+91 ${mobile}`, password });
        applyRegisteredUser(session);
        registerEl.classList.add('hidden');
        switchTab('card');
        showToast(`Account created! Welcome, ${session.name}`);
      } catch (err) {
        setFieldError(regEmail, document.getElementById('reg-email-error'), err.message);
      }
    });
  }

  if (onboardingNext && onboardingSkip) {
    onboardingNext.addEventListener('click', () => {
      if (onboardingIndex < onboardingSlides.length - 1) {
        renderOnboardingSlide(onboardingIndex + 1);
      } else {
        closeOnboarding();
      }
    });
    onboardingSkip.addEventListener('click', closeOnboarding);
  }

  switchTab('card');

  const splashEl = document.getElementById('splash-screen');
  if (splashEl) {
    setTimeout(() => {
      splashEl.classList.add('fade-out');
      setTimeout(() => {
        splashEl.remove();
        if (!localStorage.getItem('civicard_onboarded')) {
          openOnboarding(0);
        } else if (!auth.getSession()) {
          openLogin();
        }
      }, 450);
    }, 1700);
  }
})();
