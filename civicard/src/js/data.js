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
  categories: ['All', 'ID & Certs', 'Schemes', 'Transit', 'Health', 'Bills'],
  services: [
    {
      id: 'aadhaar',
      icon: '🪪',
      title: 'Aadhaar Card',
      category: 'ID & Certs',
      desc: 'Download e-Aadhaar, update address & status',
      popular: true,
      fee: 'Free / ₹50',
      time: '3–7 Days',
      docs: 'Proof of Identity & Address',
      details: {
        purpose: 'Aadhaar is a 12-digit unique biometric identity number issued by UIDAI. It serves as universal proof of identity and address for banking, government subsidies (DBT), SIM cards, e-KYC, and digital public services.',
        eligibility: [
          'Any resident of India who has resided in the country for 182 days or more in the past 12 months.',
          'Newborns and children are eligible for Baal Aadhaar (no biometrics below age 5).',
          'Non-Resident Indians (NRIs) with a valid Indian passport can apply immediately on arrival.'
        ],
        documents: [
          'Proof of Identity (PoI): Passport, PAN Card, Voter ID, or Driving Licence.',
          'Proof of Address (PoA): Utility bill, Bank Statement, Ration Card, or Rent Agreement.',
          'Proof of Date of Birth (PoB): Birth Certificate, SSLC Certificate, or Passport.'
        ],
        steps: [
          'Visit the nearest Aadhaar Seva Kendra or book an online appointment.',
          'Carry original Proof of Identity, Address, and Date of Birth documents.',
          'Submit the enrolment form and complete biometric capture (photo, fingerprints, iris).',
          'Collect the 14-digit Enrolment ID (EID) acknowledgement slip.',
          'Track status online and download your e-Aadhaar PDF once generated.'
        ],
        links: [
          { label: 'myAadhaar Portal (Download / Update)', url: 'https://myaadhaar.uidai.gov.in/' },
          { label: 'UIDAI Official Website', url: 'https://uidai.gov.in/' }
        ]
      }
    },
    {
      id: 'pan',
      icon: '💳',
      title: 'PAN Card',
      category: 'ID & Certs',
      desc: 'Apply new PAN, reprint & Aadhaar-PAN link',
      popular: true,
      fee: '₹107',
      time: '7–10 Days',
      docs: 'Aadhaar & Passport Photo',
      details: {
        purpose: 'PAN (Permanent Account Number) is a 10-character alphanumeric identifier issued by the Income Tax Department of India. It is mandatory for filing income tax returns, opening bank accounts, high-value financial transactions, and investments.',
        eligibility: [
          'Any Indian citizen (individuals, minors through parent/guardian).',
          'Non-Resident Indians (NRIs), foreign citizens, and Overseas Citizens of India (OCIs) earning taxable income in India.',
          'Registered companies, partnerships, trusts, and HUFs.'
        ],
        documents: [
          'Proof of Identity: Aadhaar Card, Passport, Voter ID, or Driving Licence.',
          'Proof of Address: Aadhaar Card, Utility Bill, Bank Statement, or Passport.',
          'Proof of Date of Birth: Birth Certificate, SSLC Certificate, Aadhaar, or Passport.',
          'Two recent passport-sized photographs (not required for instant e-PAN via Aadhaar).'
        ],
        steps: [
          'Choose Form 49A (Indian citizens) on Protean (NSDL), UTIITSL, or the Income Tax e-Filing portal.',
          'Fill in personal details, contact info, and AO code.',
          'Verify identity via Aadhaar e-KYC OTP or upload scanned documents.',
          'Pay the application fee online (free for instant e-PAN via Aadhaar e-KYC).',
          'Note the 15-digit acknowledgement number to track and download your e-PAN.'
        ],
        links: [
          { label: 'Income Tax e-Filing (Instant e-PAN)', url: 'https://www.incometax.gov.in/iec/foportal/' },
          { label: 'Protean (NSDL) PAN Portal', url: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html' },
          { label: 'UTIITSL PAN Services', url: 'https://www.pan.utiitsl.com/' }
        ]
      }
    },
    {
      id: 'voter',
      icon: '🗳️',
      title: 'Voter ID',
      category: 'ID & Certs',
      desc: 'Register to vote, EPIC download & booth info',
      popular: true,
      fee: 'Free',
      time: '14–21 Days',
      docs: 'Age Proof & Address Proof',
      details: {
        purpose: 'The Voter ID (EPIC — Electors Photo Identity Card) issued by the Election Commission of India verifies your right to vote in local, state, and national elections and serves as a widely accepted proof of identity and address.',
        eligibility: [
          'Must be a citizen of India.',
          'Must be at least 18 years of age on the qualifying date.',
          'Must be an ordinary resident of the constituency where registering and not disqualified by law.'
        ],
        documents: [
          'Proof of Age: Birth Certificate, SSLC/10th Certificate, Aadhaar Card, PAN Card, or Passport.',
          'Proof of Address: Utility bill, Aadhaar Card, Passport, Bank Passbook, or Rent Agreement.',
          'One recent passport-sized colour photograph.'
        ],
        steps: [
          'Visit the Voters’ Services Portal (voters.eci.gov.in) or open the Voter Helpline App.',
          'Sign up / log in using your mobile number and select Form 6 for new voter registration.',
          'Enter personal details, constituency, family elector details (if applicable), and upload documents.',
          'Submit the application and save the Reference ID to track verification by the BLO.',
          'Once approved, download your digital e-EPIC card directly from the portal.'
        ],
        links: [
          { label: 'Voters’ Services Portal (Form 6 / e-EPIC)', url: 'https://voters.eci.gov.in/' },
          { label: 'Election Commission of India', url: 'https://www.eci.gov.in/' }
        ]
      }
    },
    {
      id: 'passport',
      icon: '🛂',
      title: 'Passport',
      category: 'ID & Certs',
      desc: 'Fresh application, renewal & appointment status',
      popular: true,
      fee: '₹1,500',
      time: '15–30 Days',
      docs: 'Aadhaar, PAN & Birth Proof',
      details: {
        purpose: 'An Indian Passport issued by the Ministry of External Affairs (Passport Seva) is the official international travel document and the strongest proof of Indian citizenship, identity, and address.',
        eligibility: [
          'Any citizen of India by birth, descent, registration, or naturalisation.',
          'Minors (under 18) can apply with consent/documents from parents or legal guardians.',
          'For renewal/re-issue: valid passport nearing expiry (within 1 year), expired, damaged, or pages exhausted.'
        ],
        documents: [
          'Proof of Address: Aadhaar Card, Voter ID, Utility Bill, Bank Passbook, or Rent Agreement.',
          'Proof of Date of Birth: Birth Certificate, SSLC/10th Certificate, PAN Card, or Aadhaar.',
          'For Non-ECR status: Matriculation / 10th pass certificate or higher qualification proof.',
          'For Renewal: Original old passport with self-attested copies of first two and last two pages.'
        ],
        steps: [
          'Register on the Passport Seva Online Portal (passportindia.gov.in).',
          'Select "Apply for Fresh Passport / Re-issue of Passport" and fill the online form.',
          'Pay the fee online (₹1,500 for 36-page normal; ₹3,500 for Tatkaal) and schedule a PSK/POPSK appointment.',
          'Visit the Passport Seva Kendra with original documents for verification and biometrics.',
          'Complete police verification (if required) and track dispatch via Speed Post.'
        ],
        links: [
          { label: 'Passport Seva Official Portal', url: 'https://www.passportindia.gov.in/' },
          { label: 'Document Advisor & Fee Calculator', url: 'https://portal2.passportindia.gov.in/AppOnlineProject/docAdvisor/attachmentAdvFresh' }
        ]
      }
    },
    {
      id: 'schemes',
      icon: '🏛️',
      title: 'Gov. Schemes',
      category: 'Schemes',
      desc: 'Education, agriculture, women, jobs & finance',
      popular: true,
      fee: 'Free',
      time: 'Varies',
      docs: 'Aadhaar, Bank Passbook & Income Cert',
      details: {
        purpose: 'Central and State Government welfare schemes provide direct financial support, scholarships, employment opportunities, health cover, and social security across Education, Agriculture, Women Welfare, Employment, and Financial Assistance.',
        eligibility: [
          'Education — National Scholarship Portal (NSP): Pre-matric, post-matric & merit-cum-means scholarships for eligible Indian students.',
          'Agriculture — PM-KISAN Samman Nidhi: ₹6,000/year in three equal instalments to eligible landholding farmer families via DBT.',
          'Women Welfare — Sukanya Samriddhi Yojana (SSY) & PMMVY: Savings scheme for girl children under 10 and maternity benefits for eligible mothers.',
          'Employment — MGNREGA & PM Mudra Yojana (PMMY): 100 days of guaranteed rural wage employment and collateral-free micro-business loans up to ₹10 lakh.',
          'Financial Assistance — PM Jan Dhan Yojana (PMJDY) & Ayushman Bharat (PM-JAY): Zero-balance bank accounts and ₹5 lakh/year health cover for eligible families.'
        ],
        documents: [
          'Aadhaar Card (linked with mobile number and bank account for DBT).',
          'Bank Passbook / Account details.',
          'Income Certificate, Caste Certificate, or Land Records (as required by the scheme).',
          'Bonafide Student Certificate / Marksheet (for Education scholarships).'
        ],
        steps: [
          'Visit myScheme (myscheme.gov.in) to check eligibility across central and state schemes.',
          'Select the relevant scheme (Education, Agriculture, Women Welfare, Employment, or Financial Assistance).',
          'Gather Aadhaar, bank details, and supporting eligibility certificates.',
          'Apply online through the official scheme portal or visit your nearest Common Service Centre (CSC).',
          'Track application and Direct Benefit Transfer (DBT) status using your registration number.'
        ],
        links: [
          { label: 'myScheme (Find All Schemes)', url: 'https://www.myscheme.gov.in/' },
          { label: 'National Scholarship Portal (Education)', url: 'https://scholarships.gov.in/' },
          { label: 'PM-KISAN Portal (Agriculture)', url: 'https://pmkisan.gov.in/' },
          { label: 'Mudra Yojana (Employment Loans)', url: 'https://www.mudra.org.in/' },
          { label: 'PM-JAY / Ayushman Bharat (Health & Finance)', url: 'https://pmjay.gov.in/' }
        ]
      }
    },
    { id: 'transit', icon: '🚌', title: 'Transit Pass', category: 'Transit', desc: 'Tap-to-ride metro & city bus pass', popular: false, fee: '₹500/mo', time: 'Instant', docs: 'CiviCard Digital ID' },
    { id: 'library', icon: '📚', title: 'Public Library', category: 'ID & Certs', desc: 'Borrow books & digital archives', popular: false, fee: 'Free', time: 'Instant', docs: 'CiviCard Digital ID' },
    { id: 'health', icon: '🏥', title: 'Health Clinics', category: 'Health', desc: 'Appointments & vaccination record', popular: false, fee: 'Free', time: 'Same Day', docs: 'Aadhaar / Health ID' },
    { id: 'tax', icon: '🧾', title: 'Civic Bills', category: 'Bills', desc: 'Water, waste & property receipts', popular: false, fee: 'As Billed', time: 'Instant', docs: 'Property / Consumer Number' },
    { id: 'emergency', icon: '🚨', title: 'Emergency Help', category: 'Health', desc: '24/7 municipal helpline & alerts', popular: false, fee: 'Free', time: '24/7', docs: 'None required' }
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
