(() => {
  const { citizen, services, notices, initialRequests } = window.CIVICARD_DATA;
  const { renderIdCard } = window.CIVICARD_COMPONENTS;

  const state = {
    tab: 'card',
    flipped: false,
    requests: [...initialRequests]
  };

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

  function renderCardTab() {
    subtitleEl.textContent = 'Digital Citizen ID';
    mainEl.innerHTML = `
      ${renderIdCard(citizen, state.flipped)}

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
        <h2 class="section-title">Local Notices</h2>
        <button class="link-btn" data-action="go-services">All services →</button>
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

  function renderServicesTab() {
    subtitleEl.textContent = 'Citizen Services';
    mainEl.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Municipal Services</h2>
        <span class="pill info">${services.length} Active</span>
      </div>
      <div class="services-grid">
        ${services
          .map(
            (s) => `
          <button class="service-card" data-service="${s.title}">
            <div class="service-icon">${s.icon}</div>
            <h3>${s.title}</h3>
            <p>${s.desc}</p>
          </button>
        `
          )
          .join('')}
      </div>
    `;
    mainEl.querySelectorAll('.service-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast(`${btn.dataset.service} ready for ${citizen.name}`);
      });
    });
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

  function renderRequestsTab() {
    subtitleEl.textContent = 'Track Requests';
    mainEl.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">My Requests</h2>
        <button class="link-btn" id="btn-add-req">+ New</button>
      </div>
      <div class="list">
        ${state.requests
          .map(
            (r) => `
          <div class="panel">
            <div class="panel-info">
              <h3>${r.title}</h3>
              <p>${r.id} · ${r.category} · ${r.date}</p>
            </div>
            <span class="pill ${r.tone}">${r.status}</span>
          </div>
        `
          )
          .join('')}
      </div>
      <button class="btn-primary" id="btn-create-req-bottom">Submit New Civic Request</button>
    `;
    document.getElementById('btn-add-req').addEventListener('click', openNewRequestModal);
    document.getElementById('btn-create-req-bottom').addEventListener('click', openNewRequestModal);
  }

  function renderProfileTab() {
    subtitleEl.textContent = 'Citizen Profile';
    mainEl.innerHTML = `
      <div class="panel">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="avatar" style="background:linear-gradient(135deg,#1d4ed8,#0284c7);">${citizen.initials}</div>
          <div class="panel-info">
            <h3>${citizen.name}</h3>
            <p>${citizen.idNumber}</p>
            <p>${citizen.ward}</p>
          </div>
        </div>
        <span class="pill success">${citizen.status}</span>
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

      <button class="btn-secondary" id="btn-download-summary">Download Digital Card Summary</button>
      <button class="btn-secondary" id="btn-replay-onboarding">View App Tour (Onboarding)</button>
    `;
    document.getElementById('btn-download-summary').addEventListener('click', () => {
      showToast('Digital card summary saved offline');
    });
    document.getElementById('btn-replay-onboarding').addEventListener('click', () => {
      openOnboarding(0);
    });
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
    if (tab === 'requests') renderRequestsTab();
    if (tab === 'profile') renderProfileTab();
  }

  navItems.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('btn-notifications').addEventListener('click', () => {
    openModal(
      'Notifications',
      notices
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
        .join('')
    );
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
  }

  function openOnboarding(start = 0) {
    renderOnboardingSlide(start);
    onboardingEl.classList.remove('hidden');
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
        }
      }, 450);
    }, 1700);
  }
})();
