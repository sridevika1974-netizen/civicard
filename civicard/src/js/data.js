window.CIVICARD_DATA = {
  citizen: {
    name: 'Aarav Sharma',
    initials: 'AS',
    idNumber: 'CC-2026-4829-IN',
    ward: 'Ward 14 · Central Zone',
    issued: 'Jan 2026',
    validThru: 'Dec 2031',
    bloodGroup: 'O+',
    status: 'Verified',
    email: 'aarav.sharma@civic.local',
    phone: '+91 98765 43210'
  },
  services: [
    { id: 'transit', icon: '🚌', title: 'Transit Pass', desc: 'Tap-to-ride metro & city bus pass' },
    { id: 'library', icon: '📚', title: 'Public Library', desc: 'Borrow books & digital archives' },
    { id: 'health', icon: '🏥', title: 'Health Clinics', desc: 'Appointments & vaccination record' },
    { id: 'tax', icon: '🧾', title: 'Civic Bills', desc: 'Water, waste & property receipts' },
    { id: 'certs', icon: '📄', title: 'Certificates', desc: 'Birth, address & income records' },
    { id: 'emergency', icon: '🚨', title: 'Emergency Help', desc: '24/7 municipal helpline & alerts' }
  ],
  notices: [
    {
      id: 'n1',
      title: 'Water Maintenance — Ward 14',
      date: 'Today · 09:00 AM',
      detail: 'Scheduled pipeline check from 2:00 PM to 4:00 PM.',
      type: 'warning'
    },
    {
      id: 'n2',
      title: 'Annual Civic ID Renewal Open',
      date: 'Dec 28, 2026',
      detail: 'Your digital card is already up to date until Dec 2031.',
      type: 'success'
    }
  ],
  initialRequests: [
    {
      id: 'REQ-1042',
      title: 'Streetlight Repair',
      category: 'Public Works',
      date: 'Dec 29, 2026',
      status: 'In Progress',
      tone: 'warning'
    },
    {
      id: 'REQ-1038',
      title: 'Address Update Verified',
      category: 'Identity',
      date: 'Dec 18, 2026',
      status: 'Completed',
      tone: 'success'
    }
  ]
};
