window.CIVICARD_COMPONENTS = {
  renderQR(size = 112) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg" aria-label="Citizen QR Code">
        <rect width="21" height="21" fill="#ffffff"/>
        <path fill="#0f172a" d="M1,1h7v7h-7zM2,2v5h5v-5zM3,3h3v3h-3z
          M13,1h7v7h-7zM14,2v5h5v-5zM15,3h3v3h-3z
          M1,13h7v7h-7zM2,14v5h5v-5zM3,15h3v3h-3z
          M9,2h1v2h-1zM11,1h1v3h-1zM9,5h2v1h-2zM10,7h2v1h-2z
          M2,9h2v1h-2zM5,9h3v1h-3zM9,9h3v3h-3zM13,9h2v1h-2zM16,9h4v1h-4z
          M9,13h1v2h-1zM11,13h2v1h-2zM14,12h1v3h-1zM16,13h2v2h-2zM19,12h1v3h-1z
          M10,16h3v1h-3zM14,16h1v3h-1zM16,17h2v2h-2zM19,16h1v4h-1z
          M9,18h2v2h-2zM12,18h1v2h-1z"/>
      </svg>
    `;
  },

  renderIdCard(citizen, flipped) {
    return `
      <div class="card-scene">
        <div class="id-card ${flipped ? 'flipped' : ''}" id="citizen-id-card" role="button" tabindex="0" aria-label="Flip digital civic ID card">
          <div class="card-face card-front">
            <div class="card-top">
              <span class="card-chip">CiviCard · Digital ID</span>
              <span class="card-status">● ${citizen.status}</span>
            </div>
            <div class="card-body">
              <div class="avatar">${citizen.initials}</div>
              <div>
                <div class="citizen-name">${citizen.name}</div>
                <div class="citizen-meta">${citizen.ward}</div>
                <div class="citizen-meta">${citizen.idNumber}</div>
              </div>
            </div>
            <div class="card-footer">
              <span>Blood: ${citizen.bloodGroup}</span>
              <span>Issued: ${citizen.issued}</span>
              <span>Valid: ${citizen.validThru}</span>
            </div>
          </div>
          <div class="card-face card-back">
            <div class="qr-box">${this.renderQR(108)}</div>
            <div class="citizen-meta">Scan at transit gates, libraries & civic desks</div>
            <div style="font-size:0.75rem;font-weight:700;color:#1e293b;">${citizen.idNumber}</div>
          </div>
        </div>
      </div>
      <p class="card-hint">Tap card to ${flipped ? 'view front details' : 'reveal QR code'}</p>
    `;
  }
};
