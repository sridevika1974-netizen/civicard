# CiviCard — Digital Citizen ID Mobile App

A clean, mobile-first Progressive Web App (PWA) for managing a digital civic identity card, accessing municipal services, and tracking citizen requests.

## Project Structure

```text
civicard/
├── index.html            # Main mobile app shell & bottom tab navigation
├── manifest.json         # PWA manifest for home-screen install
├── sw.js                 # Service worker for offline caching
├── README.md             # Project documentation
└── src/
    ├── assets/
    │   └── icon.svg      # App icon (header, favicon, PWA)
    ├── css/
    │   └── styles.css    # Mobile-first theme, card flip, modals, nav
    └── js/
        ├── data.js       # Citizen profile, services, notices & requests
        ├── components.js # Reusable ID card & inline QR renderer
        └── app.js        # Tab routing, modal forms, toast & SW setup
```

## Features

- **Digital Citizen ID Card** with tap-to-flip QR code view
- **Quick Actions** for QR toggle, copying Citizen ID, and creating requests
- **Municipal Services** directory (Transit, Library, Health, Bills, Certificates, Emergency)
- **Citizen Request Tracker** with modal submission form
- **Profile & Notifications** view with offline-ready PWA support

## Running Locally

Open `civicard/index.html` directly in a browser, or serve the `civicard/` folder with any static server:

```bash
npx serve civicard
```
