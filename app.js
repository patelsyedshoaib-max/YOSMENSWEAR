/* ==========================================================================
   YOS MEN'S WEAR – Digital Stamp Card System
   Pure Vanilla JavaScript (Static / GitHub Pages Ready)
   Persists all 6 collections in localStorage with live cross-tab sync.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'yos_mens_wear_loyalty_db_v1';
  const INSTAGRAM_URL = 'https://instagram.com/yosmenswear';
  const WHATSAPP_NUMBER_DISPLAY = '8880813223';
  const WHATSAPP_NUMBER_E164 = '918880813223';

  const ASSETS = {
    heroVideo: './assets/aistudio/WhatsApp_Video_2026-11-30_at_3.57.42_PM_8fad79fc.mp4',
    privilegesVideo: './assets/aistudio/WhatsApp_Video_2026-11-30_at_3.57.41_PM_3c1bfbf7.mp4',
    heroPoster: './assets/images/hero_yos_menswear.jpg',
    privilegesPoster: './assets/images/reward_bespoke_suite.jpg',
    fabricTexture: './assets/images/card_fabric_texture.jpg',
  };

  /* ------------------------------------------------------------------------
     SVG Icons (Zero external icon dependencies)
     ------------------------------------------------------------------------ */
  const ICONS = {
    monogram: (cls = '') =>
      `<svg viewBox="0 0 40 40" fill="none" class="${cls}" aria-hidden="true">
        <rect x="1.5" y="1.5" width="37" height="37" rx="2" stroke="currentColor" stroke-width="1.25" stroke-opacity="0.65" />
        <path d="M12 12L20 21.5L28 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" />
        <path d="M20 21.5V29" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" />
        <circle cx="20" cy="11" r="1.4" fill="currentColor" />
      </svg>`,
    check: () =>
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
    arrowRight: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    arrowLeft: () =>
      `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
    chevronLeft: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
    user: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    phone: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    key: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>`,
    lock: (w = 14) =>
      `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    shield: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,
    award: (w = 20) =>
      `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
    clock: () =>
      `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    refresh: (spin = false) =>
      `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${spin ? 'animate-spin' : ''}" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
    logout: () =>
      `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>`,
    users: (w = 16) =>
      `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    activity: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg>`,
    search: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    plus: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
    sliders: () =>
      `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>`,
    reset: () =>
      `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
    close: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    warn: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;color:#fbbf24" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
    checkCircle: (w = 18) =>
      `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`,
    download: () =>
      `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
    instagram: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" style="color:#E2C478" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.3" stroke="currentColor" stroke-width="1.8"/><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor"/></svg>`,
    whatsapp: () =>
      `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="color:#C9A24B" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.01c-.24.68-1.42 1.31-1.95 1.39-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.29.3-.12.59.17.29.75 1.24 1.61 2 1.11.99 2.04 1.3 2.33 1.44.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.7-.17 1.38Z"/></svg>`,
  };

  const CLOTHING_MOTIFS = [
    {
      label: 'Tailored Blazer',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="motif-svg" aria-hidden="true"><path d="M8.5 3.5L12 10.5L15.5 3.5"/><path d="M8.5 3.5L4 6.5L2.5 14L6 15.5L6.5 20.5H17.5L18 15.5L21.5 14L20 6.5L15.5 3.5"/><path d="M12 10.5V20.5"/><path d="M8.5 14H10"/><path d="M14 14H15.5"/></svg>`,
    },
    {
      label: 'Egyptian Cotton Shirt',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="motif-svg" aria-hidden="true"><path d="M9 3.5L12 7L15 3.5"/><path d="M9 3.5L4.5 6L2.5 11.5L6 13V20.5H18V13L21.5 11.5L19.5 6L15 3.5"/><path d="M12 7V20.5"/><circle cx="12" cy="11.5" r="0.6" fill="currentColor"/><circle cx="12" cy="15.5" r="0.6" fill="currentColor"/></svg>`,
    },
    {
      label: 'Silk Necktie',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="motif-svg" aria-hidden="true"><path d="M9.5 3.5H14.5L13.5 7.5H10.5L9.5 3.5Z"/><path d="M10.5 7.5L8.5 17L12 21L15.5 17L13.5 7.5"/><path d="M10 13.5L13.8 11.5"/></svg>`,
    },
    {
      label: 'Pressed Trousers',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="motif-svg" aria-hidden="true"><path d="M6.5 3.5H17.5L18.5 20.5H13.5L12 11.5L10.5 20.5H5.5L6.5 3.5Z"/><path d="M6.3 7H17.7"/><path d="M12 3.5V7"/></svg>`,
    },
    {
      label: 'Leather Oxford',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="motif-svg" aria-hidden="true"><path d="M3.5 15.5V9.5L8.5 10.5L11.5 12.5C13.5 13.3 16.5 13.5 19.5 14.3C20.5 14.6 21 15.3 21 16.5H3.5V15.5Z"/><path d="M3.5 16.5V18.5H8.5V17.5H11V18.5H20.5V16.5"/><path d="M11 12.2L12.5 10.8"/><path d="M13 13L14.2 11.6"/></svg>`,
    },
    {
      label: 'Bespoke Privilege',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="motif-svg" aria-hidden="true"><path d="M3.5 17.5L5.5 7.5L9.8 11.5L12 5.5L14.2 11.5L18.5 7.5L20.5 17.5H3.5Z"/><path d="M5 20H19"/></svg>`,
    },
  ];

  /* ------------------------------------------------------------------------
     Security, Escaping & Crypto Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw, fallback) {
    try {
      const parsed = new URL(raw);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
        ? parsed.toString()
        : fallback;
    } catch {
      return fallback;
    }
  }

  function randomHex(bytes = 9) {
    const arr = new Uint8Array(bytes);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function generateId(prefix) {
    return `${prefix}_${randomHex(8)}`;
  }

  function timingSafeEqual(a, b) {
    const sa = String(a);
    const sb = String(b);
    if (sa.length !== sb.length) return false;
    let diff = 0;
    for (let i = 0; i < sa.length; i++) {
      diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
    }
    return diff === 0;
  }

  // Fallback digest if crypto.subtle is unavailable (e.g., insecure file://)
  function fallbackHash(str) {
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  async function sha256Hex(input) {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(input);
      const hash = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return fallbackHash(input);
  }

  async function hashPassword(password) {
    const salt = randomHex(12);
    const digest = await sha256Hex(`yos_v1:${salt}:${password}`);
    return `${salt}:${digest}`;
  }

  async function verifyPassword(password, storedHash) {
    const parts = String(storedHash || '').split(':');
    if (parts.length !== 2) return false;
    const [salt, expected] = parts;
    const candidate = await sha256Hex(`yos_v1:${salt}:${password}`);
    return timingSafeEqual(candidate, expected);
  }

  // Default PIN 0000 verified via salted hash
  const DEFAULT_PIN_SALT = 'yos_gate_salt';
  const DEFAULT_PIN_DIGEST_PROMISE = sha256Hex(`${DEFAULT_PIN_SALT}:0000`);

  async function verifySecurityPin(inputPin) {
    const pin = String(inputPin || '').trim();
    if (!pin) return false;
    const db = loadDb();
    if (db.Settings && db.Settings.pinHash) {
      return verifyPassword(pin, db.Settings.pinHash);
    }
    const candidate = await sha256Hex(`${DEFAULT_PIN_SALT}:${pin}`);
    const expected = await DEFAULT_PIN_DIGEST_PROMISE;
    return timingSafeEqual(candidate, expected);
  }

  function normalizeMobile(raw) {
    const cleaned = String(raw || '').replace(/[\s\-().]/g, '').trim();
    const hasPlus = cleaned.startsWith('+');
    const digits = cleaned.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) return null;
    return hasPlus ? `+${digits}` : digits;
  }

  function maskMobile(mobile) {
    if (!mobile || mobile.length <= 4) return '••••';
    return `${mobile.slice(0, Math.min(3, mobile.length - 4))}${'•'.repeat(
      Math.max(2, mobile.length - 7)
    )}${mobile.slice(-4)}`;
  }

  function sanitizeText(raw, maxLen) {
    return String(raw || '')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim()
      .slice(0, maxLen);
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(d);
  }

  function formatShortDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);
  }

  /* ------------------------------------------------------------------------
     Database Layer (6 Collections stored persistently in localStorage)
     ------------------------------------------------------------------------ */
  function createEmptyDb() {
    return {
      Customers: [],
      Admins: [],
      StampCards: [],
      StampHistory: [],
      Rewards: [],
      ActivityLogs: [],
      Settings: {},
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyDb();
      const parsed = JSON.parse(raw);
      return {
        Customers: Array.isArray(parsed.Customers) ? parsed.Customers : [],
        Admins: Array.isArray(parsed.Admins) ? parsed.Admins : [],
        StampCards: Array.isArray(parsed.StampCards) ? parsed.StampCards : [],
        StampHistory: Array.isArray(parsed.StampHistory) ? parsed.StampHistory : [],
        Rewards: Array.isArray(parsed.Rewards) ? parsed.Rewards : [],
        ActivityLogs: Array.isArray(parsed.ActivityLogs) ? parsed.ActivityLogs : [],
        Settings: parsed.Settings && typeof parsed.Settings === 'object' ? parsed.Settings : {},
      };
    } catch {
      return createEmptyDb();
    }
  }

  function saveDb(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function logActivity(db, { action, admin, customer, summary }) {
    db.ActivityLogs.unshift({
      _id: generateId('log'),
      action,
      adminId: admin.id || admin._id,
      adminUsername: admin.username,
      customerId: customer ? customer._id : undefined,
      customerName: customer ? customer.fullName : undefined,
      customerMobile: customer ? customer.mobileNumber : undefined,
      summary,
      createdAt: new Date().toISOString(),
    });
    if (db.ActivityLogs.length > 300) {
      db.ActivityLogs = db.ActivityLogs.slice(0, 300);
    }
  }

  function getCustomerSnapshot(customerId) {
    const db = loadDb();
    const customer = db.Customers.find((c) => c._id === customerId);
    if (!customer) return null;
    const card = db.StampCards.find((c) => c.customerId === customerId);
    if (!card) return null;
    const stampHistory = db.StampHistory
      .filter((s) => s.customerId === customerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const rewards = db.Rewards
      .filter((r) => r.customerId === customerId)
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
    return { customer, card, stampHistory, rewards };
  }

  /* ------------------------------------------------------------------------
     In-Memory Application State (Session tokens never stored in localStorage)
     ------------------------------------------------------------------------ */
  const state = {
    view: isAdminHash(window.location.hash) ? 'admin-auth' : 'landing',
    authTab: 'register',
    otpStep: 'phone',
    otpMobile: '',
    otpMeta: null,
    activeOtpChallenge: null,
    authError: null,
    customerId: null,
    liveToast: null,
    justStamped: false,
    prevCustomerCard: null,
    adminStep: 'pin-gate',
    adminGateVerified: false,
    adminConfigured: false,
    adminUser: null,
    adminSection: 'customers',
    adminSearch: '',
    adminStatusFilter: 'all',
    adminRewardFilter: 'all',
    adminSelectedCustomerId: null,
    adminDetailTab: 'stamps',
    adminError: null,
    pinModal: null, // { action, error, successMessage, selectedLimit, customLimit, note, reason, confirmed }
  };

  let toastTimer = null;
  let stampedTimer = null;

  function isAdminHash(hash) {
    const normalized = String(hash || '').replace(/^#\/?/, '').toLowerCase();
    return normalized === 'admin' || normalized === 'staff-portal';
  }

  function showLiveToast(message) {
    state.liveToast = message;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.liveToast = null;
      if (state.view === 'customer') render();
    }, 5000);
  }

  function triggerStampPop() {
    state.justStamped = true;
    if (stampedTimer) clearTimeout(stampedTimer);
    stampedTimer = setTimeout(() => {
      state.justStamped = false;
    }, 1800);
  }

  /* ------------------------------------------------------------------------
     Reusable Template Builders
     ------------------------------------------------------------------------ */
  function renderStampCardHtml(customer, card, compact = false, animateLatest = false) {
    const ratio = Math.min(100, Math.round((card.currentStamps / Math.max(1, card.stampLimit)) * 100));
    const isCompleted = card.currentStamps >= card.stampLimit || card.status === 'completed';
    const remaining = Math.max(0, card.stampLimit - card.currentStamps);
    const colsClass =
      card.stampLimit <= 6
        ? 'cols-6'
        : card.stampLimit <= 8
        ? 'cols-8'
        : card.stampLimit <= 10
        ? 'cols-10'
        : 'cols-12';

    const slotsHtml = Array.from({ length: card.stampLimit })
      .map((_, idx) => {
        const slotNumber = idx + 1;
        const isStamped = slotNumber <= card.currentStamps;
        const isLatest = animateLatest && slotNumber === card.currentStamps;
        const motif = CLOTHING_MOTIFS[idx % CLOTHING_MOTIFS.length];
        const title = isStamped
          ? `Stamp ${slotNumber} Collected (${motif.label})`
          : `Stamp ${slotNumber} Available (${motif.label})`;

        return `
          <div class="stamp-slot-item ${isLatest ? 'animate-pop' : ''}" title="${escapeHtml(title)}">
            <div class="stamp-circle ${isStamped ? 'stamped' : 'empty'}">
              ${motif.svg}
              ${
                isStamped
                  ? `<span class="stamp-check" aria-label="Stamp ${slotNumber} completed">${ICONS.check()}</span>`
                  : ''
              }
            </div>
            <span class="stamp-index tabular-nums ${isStamped ? 'stamped' : ''}">
              ${String(slotNumber).padStart(2, '0')}
            </span>
          </div>
        `;
      })
      .join('');

    return `
      <div class="stamp-card ${compact ? 'compact' : ''}">
        <div class="stamp-card-bg">
          <img src="${ASSETS.fabricTexture}" alt="" onerror="this.style.display='none'" />
          <div class="stamp-card-overlay"></div>
          ${isCompleted ? '<div class="stamp-card-shimmer gold-shimmer"></div>' : ''}
        </div>
        <div class="gold-hairline" style="position:relative"></div>
        <div class="stamp-card-body">
          <div class="stamp-card-head">
            <div class="stamp-card-brand">
              ${ICONS.monogram('yos-logo-lg')}
              <div>
                <p class="stamp-card-title">YOS MEN&apos;S WEAR</p>
                <p class="stamp-card-sub">Private Client Loyalty Card · Cycle ${card.cycleNumber}</p>
              </div>
            </div>
            <div class="stamp-card-member">
              <p class="stamp-card-name">${escapeHtml(customer.fullName)}</p>
              <p class="stamp-card-meta tabular-nums">${escapeHtml(customer.mobileNumber)} · ${escapeHtml(card.cardNumber)}</p>
            </div>
          </div>

          ${
            isCompleted
              ? `<div class="congrats-banner animate-fade-up">
                  <div class="congrats-left">
                    <div class="congrats-badge">${ICONS.award(20)}</div>
                    <div>
                      <p class="congrats-title">Congratulations — Reward Completed</p>
                      <p class="congrats-text">All ${card.stampLimit} stamps collected for Cycle ${card.cycleNumber}. Present this card in-store to redeem your YOS bespoke privilege.</p>
                    </div>
                  </div>
                  <span class="font-mono status-gold nowrap" style="font-size:0.75rem">Ready in store</span>
                </div>`
              : ''
          }

          <div class="stamp-grid ${colsClass}">${slotsHtml}</div>

          <div class="stamp-card-footer">
            <div class="stamp-progress-meta">
              <p class="stamp-count-label tabular-nums">${card.currentStamps}/${card.stampLimit} STAMPS COLLECTED</p>
              <p class="stamp-remaining-label tabular-nums">${
                isCompleted
                  ? 'Cycle complete · Ready to redeem'
                  : `${remaining} ${remaining === 1 ? 'stamp' : 'stamps'} remaining`
              }</p>
            </div>
            <div class="progress-track progress-track-lg" role="progressbar" aria-valuenow="${card.currentStamps}" aria-valuemin="0" aria-valuemax="${card.stampLimit}">
              <div class="progress-fill" style="width:${ratio}%"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFooterHtml(showAdminTrigger = true) {
    const ig = safeUrl(INSTAGRAM_URL, 'https://instagram.com/yosmenswear');
    const waText = encodeURIComponent(
      "Hello YOS MEN'S WEAR, I have a question regarding my Digital Stamp Card."
    );
    const wa = `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${waText}`;

    return `
      <footer class="site-footer">
        <div class="container footer-inner">
          <div class="footer-top">
            <div>
              <p class="footer-brand">YOS MEN&apos;S WEAR</p>
              <p class="footer-tagline">Fine Tailoring &amp; Menswear House · Private Client Loyalty Program</p>
            </div>
            <div class="footer-socials">
              <a href="${escapeHtml(ig)}" target="_blank" rel="noopener noreferrer" class="social-link" aria-label="Visit YOS MEN'S WEAR on Instagram">
                ${ICONS.instagram()}
                <span>Instagram</span>
              </a>
              <a href="${escapeHtml(wa)}" target="_blank" rel="noopener noreferrer" class="social-link" aria-label="Chat with YOS MEN'S WEAR on WhatsApp at ${WHATSAPP_NUMBER_DISPLAY}">
                ${ICONS.whatsapp()}
                <span class="tabular-nums">WhatsApp · ${WHATSAPP_NUMBER_DISPLAY}</span>
              </a>
            </div>
          </div>
          <div class="footer-bottom">
            <p style="margin:0">&copy; ${new Date().getFullYear()} YOS MEN&apos;S WEAR. All rights reserved.</p>
            ${
              showAdminTrigger
                ? `<button type="button" class="footer-admin-btn" data-action="open-admin-gate" aria-label="Staff security portal" title="Staff Portal">${ICONS.lock(14)}</button>`
                : ''
            }
          </div>
        </div>
      </footer>
    `;
  }

  /* ------------------------------------------------------------------------
     Views
     ------------------------------------------------------------------------ */
  function renderLandingView() {
    const previewSlots = CLOTHING_MOTIFS.map((m, i) => {
      const filled = i < 4;
      return `
        <div class="preview-slot ${filled ? 'filled' : 'empty'}">
          ${m.svg}
          ${filled ? `<span class="preview-check">${ICONS.check()}</span>` : ''}
        </div>
      `;
    }).join('');

    let authFormHtml = '';
    if (state.authTab === 'register') {
      authFormHtml = `
        <form id="form-register" autocomplete="on">
          <div class="field">
            <label class="field-label" for="reg-fullname">Full Name</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.user()}</span>
              <input id="reg-fullname" name="fullName" type="text" required minlength="2" maxlength="80" autocomplete="name" placeholder="e.g. Alexander Vance" class="input input-with-icon" />
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="reg-mobile">Mobile Number</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.phone()}</span>
              <input id="reg-mobile" name="mobileNumber" type="tel" required autocomplete="tel" placeholder="+91 98765 43210" class="input input-with-icon font-mono" />
            </div>
          </div>
          ${state.authError ? `<p class="alert alert-error" role="alert">${escapeHtml(state.authError)}</p>` : ''}
          <div class="field">
            <button type="submit" class="btn btn-gold btn-lg btn-block">
              <span>Create Account</span>
              ${ICONS.arrowRight()}
            </button>
          </div>
          <p class="auth-footnote">Each member receives one active digital stamp card · Instant activation</p>
        </form>
      `;
    } else if (state.otpStep === 'phone') {
      authFormHtml = `
        <form id="form-request-otp">
          <div class="field">
            <label class="field-label" for="login-mobile">Registered Mobile Number</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.phone()}</span>
              <input id="login-mobile" name="mobileNumber" type="tel" required autocomplete="tel" value="${escapeHtml(state.otpMobile)}" placeholder="Enter your registered number" class="input input-with-icon font-mono" />
            </div>
          </div>
          ${state.authError ? `<p class="alert alert-error" role="alert">${escapeHtml(state.authError)}</p>` : ''}
          <div class="field">
            <button type="submit" class="btn btn-gold btn-lg btn-block">
              <span>Send Verification Code</span>
              ${ICONS.arrowRight()}
            </button>
          </div>
          <p class="auth-footnote">Secure 6-digit one-time passcode verification</p>
        </form>
      `;
    } else {
      const meta = state.otpMeta || { maskedMobile: '', customerName: '', previewOtp: '' };
      authFormHtml = `
        <form id="form-verify-otp">
          <div class="otp-meta-row">
            <span>Code sent for <strong style="color:#F8F7F4">${escapeHtml(meta.customerName)}</strong> (${escapeHtml(meta.maskedMobile)})</span>
            <button type="button" class="link-btn" data-action="otp-change-phone">Change number</button>
          </div>
          ${
            meta.previewOtp
              ? `<div class="alert alert-gold" style="margin-top:14px">
                  <span style="font-size:0.75rem">Your verification code:</span>
                  <span class="font-mono tabular-nums" style="font-size:1rem;font-weight:600;letter-spacing:0.22em;color:#F8F7F4">${escapeHtml(meta.previewOtp)}</span>
                </div>`
              : ''
          }
          <div class="field">
            <label class="field-label" for="login-otp">6-Digit Verification Code</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.key()}</span>
              <input id="login-otp" name="code" type="text" inputmode="numeric" pattern="\\d{6}" maxlength="6" required placeholder="000000" class="input input-with-icon input-otp" />
            </div>
          </div>
          ${state.authError ? `<p class="alert alert-error" role="alert">${escapeHtml(state.authError)}</p>` : ''}
          <div class="field">
            <button type="submit" class="btn btn-gold btn-lg btn-block">
              <span>Verify &amp; Open Card</span>
              ${ICONS.arrowRight()}
            </button>
          </div>
        </form>
      `;
    }

    return `
      <div class="app-main-grow">
        <header class="topbar">
          <div class="container topbar-inner">
            <a href="#top" class="brand-wordmark">YOS MEN&apos;S WEAR</a>
            <nav class="topbar-nav" aria-label="Primary">
              <a href="#member-access">Stamp Card</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#privileges">Privileges</a>
              <button type="button" data-action="switch-auth" data-tab="login">Member Sign In</button>
            </nav>
            <button type="button" class="btn btn-gold" data-action="switch-auth" data-tab="register">Create Card</button>
          </div>
        </header>

        <main id="top">
          <section id="member-access" class="hero-section">
            <div class="container">
              <div class="hero-grid">
                <div class="hero-left">
                  <div>
                    <p class="kicker">PRIVATE CLIENT LOYALTY</p>
                    <h1 class="hero-title">Collect six tailored stamps. Unlock a YOS wardrobe privilege.</h1>
                    <p class="hero-subtitle">
                      Register once with your mobile number to receive your personal YOS MEN&apos;S
                      WEAR digital stamp card. Every qualifying in-store purchase brings you closer
                      to a complimentary bespoke reward.
                    </p>
                  </div>

                  <div class="auth-panel">
                    <div class="segmented" role="tablist" aria-label="Member account options">
                      <button type="button" role="tab" aria-selected="${state.authTab === 'register'}" class="seg-btn ${state.authTab === 'register' ? 'active' : ''}" data-action="auth-tab" data-tab="register">Create Account</button>
                      <button type="button" role="tab" aria-selected="${state.authTab === 'login'}" class="seg-btn ${state.authTab === 'login' ? 'active' : ''}" data-action="auth-tab" data-tab="login">Member Sign In</button>
                    </div>
                    ${authFormHtml}
                  </div>
                </div>

                <div class="hero-media">
                  <video src="${ASSETS.heroVideo}" poster="${ASSETS.heroPoster}" autoplay muted loop playsinline preload="auto" aria-label="YOS MEN'S WEAR store interior showcase video"></video>
                  <div class="hero-scrim"></div>
                  <div class="preview-card animate-fade-up">
                    <div class="preview-card-head">
                      <div class="preview-brand">
                        ${ICONS.monogram('yos-logo-sm')}
                        <div>
                          <p class="preview-brand-title">YOS MEN&apos;S WEAR</p>
                          <p class="preview-brand-sub">6-Stamp Digital Card Preview</p>
                        </div>
                      </div>
                      <span class="font-mono status-gold tabular-nums" style="font-size:0.75rem">4/6</span>
                    </div>
                    <div class="preview-slots">${previewSlots}</div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:66.7%"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="how-it-works" class="band-section">
            <div class="container">
              <div style="max-width:560px">
                <p class="kicker">THE LOYALTY RITUAL</p>
                <h2 class="section-heading">Effortless rewards tailored to your wardrobe.</h2>
              </div>
              <div class="steps-grid">
                <div class="step-item">
                  <p class="step-num tabular-nums">01.</p>
                  <h3 class="step-title">Register Your Card</h3>
                  <p class="step-desc">Enter your full name and mobile number to activate your private digital stamp card with six bespoke slots.</p>
                </div>
                <div class="step-item">
                  <p class="step-num tabular-nums">02.</p>
                  <h3 class="step-title">Collect Verified Stamps</h3>
                  <p class="step-desc">Share your mobile number at checkout. Our store specialists verify and apply each golden stamp in real time.</p>
                </div>
                <div class="step-item">
                  <p class="step-num tabular-nums">03.</p>
                  <h3 class="step-title">Redeem &amp; Begin Anew</h3>
                  <p class="step-desc">Complete all six stamps to unlock your YOS tailoring reward, preserve your loyalty history, and open your next cycle.</p>
                </div>
              </div>
            </div>
          </section>

          <section id="privileges" class="privileges-section">
            <div class="container">
              <div class="privileges-grid">
                <div class="video-frame">
                  <video src="${ASSETS.privilegesVideo}" poster="${ASSETS.privilegesPoster}" autoplay muted loop playsinline preload="auto" aria-label="YOS MEN'S WEAR showroom lighting showcase video"></video>
                </div>
                <div>
                  <p class="kicker">MEMBER PRIVILEGES</p>
                  <h2 class="section-heading">Every visit permanently recorded. Never lose a paper card again.</h2>
                  <p class="privileges-copy">
                    Your digital card lives securely in your YOS client profile—accessible anytime
                    from iPhone, Android, tablet, or desktop with instant stamp synchronization and
                    complete reward history.
                  </p>
                  <div class="privileges-stats">
                    <div>
                      <p class="priv-stat-value gold tabular-nums">6</p>
                      <p class="priv-stat-label">Initial stamp slots</p>
                    </div>
                    <div>
                      <p class="priv-stat-value tabular-nums">100%</p>
                      <p class="priv-stat-label">PIN-verified stamps</p>
                    </div>
                    <div>
                      <p class="priv-stat-value">Live</p>
                      <p class="priv-stat-label">Instant card updates</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
      ${renderFooterHtml(true)}
    `;
  }

  function renderCustomerView() {
    const snapshot = state.customerId ? getCustomerSnapshot(state.customerId) : null;
    if (!snapshot) {
      state.customerId = null;
      state.view = 'landing';
      return renderLandingView();
    }

    const { customer, card, stampHistory, rewards } = snapshot;
    const remaining = Math.max(0, card.stampLimit - card.currentStamps);
    const isRewardReady = card.currentStamps >= card.stampLimit || card.status === 'completed';

    const historyHtml =
      stampHistory.length === 0
        ? `<div class="empty-state">
            ${ICONS.clock()}
            <p class="empty-title">No stamps yet</p>
            <p class="empty-text">Present your mobile number (${escapeHtml(customer.mobileNumber)}) at YOS MEN&apos;S WEAR on your next purchase to collect your first golden stamp.</p>
          </div>`
        : `<ul class="history-list">
            ${stampHistory
              .map((item) => {
                const title =
                  item.eventType === 'added'
                    ? `Stamp #${item.stampNumber} of ${item.stampLimitAtTime} Collected`
                    : item.eventType === 'limit_increased'
                    ? `Card Expanded to ${item.stampLimitAtTime} Slots`
                    : item.eventType === 'cycle_started'
                    ? `Started Loyalty Cycle ${item.cycleNumber}`
                    : 'Active Stamps Reset';
                return `
                  <li class="history-item">
                    <div>
                      <p class="history-item-title">${escapeHtml(title)}</p>
                      <p class="history-item-note">${escapeHtml(item.note)} · Cycle ${item.cycleNumber}</p>
                    </div>
                    <span class="history-item-date tabular-nums">${escapeHtml(formatDateTime(item.createdAt))}</span>
                  </li>
                `;
              })
              .join('')}
          </ul>`;

    const rewardsHtml =
      rewards.length === 0
        ? `<div class="empty-state">
            ${ICONS.award(26)}
            <p class="empty-title">Your first reward awaits</p>
            <p class="empty-text">Collect all ${card.stampLimit} stamps to complete Cycle ${card.cycleNumber} and unlock your YOS reward.</p>
          </div>`
        : `<ul class="history-list">
            ${rewards
              .map(
                (r) => `
                <li class="history-item" style="flex-direction:column;gap:4px">
                  <div style="display:flex;width:100%;justify-content:space-between;gap:12px">
                    <p class="history-item-title" style="font-weight:600">${escapeHtml(r.rewardTitle)}</p>
                    <span class="font-mono ${r.status === 'ready' ? 'status-gold' : 'status-muted'}" style="font-size:0.72rem;white-space:nowrap">
                      ${r.status === 'ready' ? 'Ready to Redeem' : 'Redeemed'}
                    </span>
                  </div>
                  <p class="history-item-note font-mono tabular-nums">
                    ${r.stampsCompleted} stamps · Completed ${escapeHtml(formatShortDate(r.completedAt))}${
                      r.redeemedAt ? ` · Redeemed ${escapeHtml(formatShortDate(r.redeemedAt))}` : ''
                    }
                  </p>
                </li>`
              )
              .join('')}
          </ul>`;

    return `
      <div class="app-main-grow">
        <header class="topbar">
          <div class="container container-narrow topbar-inner">
            <a href="#my-card" class="brand-wordmark">YOS MEN&apos;S WEAR</a>
            <nav class="topbar-nav" aria-label="Member">
              <a href="#my-card">My Card</a>
              <a href="#stamp-history">Stamp History</a>
              <a href="#reward-history">Rewards</a>
            </nav>
            <button type="button" class="btn btn-outline" data-action="customer-logout">
              ${ICONS.logout()}
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main class="container container-narrow page-section">
          ${
            state.liveToast
              ? `<div class="alert alert-toast animate-fade-up" role="status">
                  <span style="color:#E2C478;display:flex">${ICONS.checkCircle(18)}</span>
                  <span>${escapeHtml(state.liveToast)}</span>
                </div>`
              : ''
          }

          <div class="page-head">
            <div>
              <p class="kicker">PRIVATE MEMBER PORTAL</p>
              <h1 class="page-title">Welcome back, ${escapeHtml(customer.fullName)}</h1>
              <p class="page-meta tabular-nums">${escapeHtml(customer.mobileNumber)} · Member ${escapeHtml(customer.memberCode)} · Joined ${escapeHtml(formatShortDate(customer.createdAt))}</p>
            </div>
            <button type="button" class="btn btn-outline" data-action="customer-refresh">
              ${ICONS.refresh(false)}
              <span>Refresh Card</span>
            </button>
          </div>

          <section id="my-card">
            ${renderStampCardHtml(customer, card, false, state.justStamped)}
          </section>

          <section class="metric-strip" aria-label="Loyalty summary metrics">
            <div class="metric-cell">
              <p class="metric-label">Active Stamps</p>
              <p class="metric-value gold tabular-nums">${card.currentStamps} / ${card.stampLimit}</p>
            </div>
            <div class="metric-cell">
              <p class="metric-label">Remaining Stamps</p>
              <p class="metric-value tabular-nums">${remaining}</p>
            </div>
            <div class="metric-cell">
              <p class="metric-label">Lifetime Stamps</p>
              <p class="metric-value tabular-nums">${card.totalLifetimeStamps}</p>
            </div>
            <div class="metric-cell">
              <p class="metric-label">Reward Status</p>
              <p class="metric-value metric-value-text ${isRewardReady ? 'gold' : ''}">${
                isRewardReady ? 'Reward Ready' : 'In Progress'
              }</p>
            </div>
          </section>

          <div class="history-grid">
            <section id="stamp-history" class="panel panel-pad">
              <div class="panel-head">
                <div>
                  <h2 class="panel-title">Stamp History</h2>
                  <p class="panel-sub">Verified in-store stamp activity on your card</p>
                </div>
                <span class="font-mono status-muted tabular-nums" style="font-size:0.75rem">${stampHistory.length} records</span>
              </div>
              ${historyHtml}
            </section>

            <section id="reward-history" class="panel panel-pad">
              <div class="panel-head">
                <div>
                  <h2 class="panel-title">Completed Cards</h2>
                  <p class="panel-sub">Previous cycles &amp; earned privileges</p>
                </div>
                <span class="font-mono status-gold tabular-nums" style="font-size:0.75rem">${rewards.length} earned</span>
              </div>
              ${rewardsHtml}
            </section>
          </div>
        </main>
      </div>
      ${renderFooterHtml(false)}
    `;
  }

  function renderAdminAuthView() {
    let bodyHtml = '';
    if (state.adminStep === 'pin-gate') {
      bodyHtml = `
        <form id="form-admin-pin">
          <h1 class="auth-card-title">Security PIN Required</h1>
          <p class="auth-card-desc">Enter the store Security PIN to unlock the owner portal.</p>
          <div class="field">
            <label class="field-label" for="admin-gate-pin">Security PIN</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.lock(16)}</span>
              <input id="admin-gate-pin" name="pin" type="password" inputmode="numeric" required maxlength="12" placeholder="••••" class="input input-with-icon input-pin" />
            </div>
          </div>
          ${state.adminError ? `<p class="alert alert-error" role="alert">${escapeHtml(state.adminError)}</p>` : ''}
          <div class="field">
            <button type="submit" class="btn btn-gold btn-lg btn-block">
              ${ICONS.shield()}
              <span>Unlock Owner Portal</span>
            </button>
          </div>
        </form>
      `;
    } else if (!state.adminConfigured) {
      bodyHtml = `
        <form id="form-admin-bootstrap">
          <p class="status-gold" style="margin:0;font-size:0.72rem">One-Time Setup · Registration locks permanently after completion</p>
          <h1 class="auth-card-title">Register Store Owner</h1>
          <p class="auth-card-desc">Register your owner account once. Every time after this, sign in using your mobile number (or username) and password.</p>
          <div class="field">
            <label class="field-label" for="boot-name">Owner Full Name</label>
            <input id="boot-name" name="displayName" type="text" required maxlength="60" placeholder="e.g. Store Owner" class="input" style="margin-top:6px" />
          </div>
          <div class="field">
            <label class="field-label" for="boot-mobile">Owner Mobile Number</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.phone()}</span>
              <input id="boot-mobile" name="mobileNumber" type="tel" required autocomplete="tel" placeholder="e.g. 8880813223" class="input input-with-icon font-mono tabular-nums" />
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="boot-username">Username <span class="field-label-hint">(optional)</span></label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.user()}</span>
              <input id="boot-username" name="username" type="text" minlength="3" maxlength="32" placeholder="e.g. yosowner (or leave blank)" class="input input-with-icon" />
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="boot-password">Password (minimum 6 characters)</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.key()}</span>
              <input id="boot-password" name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="Choose a strong password" class="input input-with-icon" />
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="boot-confirm">Confirm Password</label>
            <input id="boot-confirm" name="confirmPassword" type="password" required minlength="6" autocomplete="new-password" placeholder="Re-enter password" class="input" style="margin-top:6px" />
          </div>
          ${state.adminError ? `<p class="alert alert-error" role="alert">${escapeHtml(state.adminError)}</p>` : ''}
          <div class="field">
            <button type="submit" class="btn btn-gold btn-lg btn-block">Register Owner &amp; Enter Dashboard</button>
          </div>
        </form>
      `;
    } else {
      bodyHtml = `
        <form id="form-admin-login">
          <h1 class="auth-card-title">Owner Sign In</h1>
          <p class="auth-card-desc">Security PIN verified. Sign in with your registered mobile number (or username) and password.</p>
          <div class="field">
            <label class="field-label" for="admin-identifier">Mobile Number or Username</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.phone()}</span>
              <input id="admin-identifier" name="identifier" type="text" required autocomplete="username" placeholder="e.g. 8880813223 or username" class="input input-with-icon" />
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="admin-password">Password</label>
            <div class="input-wrap">
              <span class="input-icon">${ICONS.key()}</span>
              <input id="admin-password" name="password" type="password" required autocomplete="current-password" placeholder="Enter your password" class="input input-with-icon" />
            </div>
          </div>
          ${state.adminError ? `<p class="alert alert-error" role="alert">${escapeHtml(state.adminError)}</p>` : ''}
          <div class="field">
            <button type="submit" class="btn btn-gold btn-lg btn-block">Sign In to Admin Dashboard</button>
          </div>
        </form>
      `;
    }

    return `
      <main class="auth-screen">
        <div class="auth-screen-inner">
          <button type="button" class="back-link" data-action="admin-cancel">
            ${ICONS.arrowLeft()}
            <span>Return to Storefront</span>
          </button>
          <div class="auth-card animate-fade-up">
            <div class="gold-hairline"></div>
            <div class="auth-card-body">
              <div class="auth-card-head">
                ${ICONS.monogram('yos-logo-md')}
                <div>
                  <p class="preview-brand-title" style="letter-spacing:0.16em">YOS MEN&apos;S WEAR</p>
                  <p class="preview-brand-sub">Store Owner Portal</p>
                </div>
              </div>
              ${bodyHtml}
            </div>
          </div>
        </div>
      </main>
    `;
  }

  function buildCustomersTableBody(db) {
    const q = state.adminSearch.trim().toLowerCase();
    const rows = db.Customers
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((c) => {
        if (q) {
          const hit =
            c.fullName.toLowerCase().includes(q) ||
            c.mobileNumber.toLowerCase().includes(q) ||
            c.memberCode.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (state.adminStatusFilter === 'all') return true;
        const card = db.StampCards.find((sc) => sc.customerId === c._id);
        const completed = card && (card.status === 'completed' || card.currentStamps >= card.stampLimit);
        return state.adminStatusFilter === 'completed' ? Boolean(completed) : !completed;
      });

    if (rows.length === 0) {
      return `
        <tr>
          <td colspan="6" style="padding:52px 20px;text-align:center">
            <div style="color:#55544f;display:flex;justify-content:center">${ICONS.users(28)}</div>
            <p class="empty-title">${q ? 'No customers match your search' : 'No registered customers yet'}</p>
            <p class="empty-text">${
              q
                ? 'Try searching by a different name or mobile number.'
                : 'Customers who register from the storefront will appear here automatically.'
            }</p>
          </td>
        </tr>
      `;
    }

    return rows
      .map((customer) => {
        const card = db.StampCards.find((sc) => sc.customerId === customer._id);
        const current = card ? card.currentStamps : 0;
        const limit = card ? card.stampLimit : 6;
        const ratio = Math.min(100, Math.round((current / Math.max(1, limit)) * 100));
        const completed = card && (card.status === 'completed' || current >= limit);
        const completedCount = db.Rewards.filter((r) => r.customerId === customer._id).length;

        return `
          <tr class="clickable" data-action="open-customer" data-id="${escapeHtml(customer._id)}">
            <td>
              <p class="cell-primary">${escapeHtml(customer.fullName)}</p>
              <p class="cell-sub tabular-nums">${escapeHtml(customer.memberCode)} · Cycle ${card ? card.cycleNumber : 1}</p>
            </td>
            <td class="font-mono tabular-nums nowrap">${escapeHtml(customer.mobileNumber)}</td>
            <td>
              <div class="mini-progress">
                <div class="mini-bar"><div class="mini-bar-fill" style="width:${ratio}%"></div></div>
                <span class="font-mono tabular-nums" style="color:#F8F7F4;font-weight:500">${current}/${limit}</span>
              </div>
            </td>
            <td class="nowrap">
              <span class="${completed ? 'status-gold' : 'status-muted'}">${completed ? 'Reward Ready' : 'Active'}</span>
            </td>
            <td class="font-mono tabular-nums">${completedCount}</td>
            <td class="right nowrap">
              <button type="button" class="btn btn-outline btn-sm" style="color:#E2C478" data-action="open-customer" data-id="${escapeHtml(customer._id)}">Open Card</button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderPinModalHtml() {
    const modal = state.pinModal;
    if (!modal || !state.adminSelectedCustomerId) return '';
    const detail = getCustomerSnapshot(state.adminSelectedCustomerId);
    if (!detail) return '';

    const { customer, card } = detail;
    if (modal.successMessage) {
      return `
        <div class="modal-backdrop" role="dialog" aria-modal="true">
          <div class="modal-card">
            <div class="modal-success">
              <div class="success-badge animate-pop">${ICONS.checkCircle(28)}</div>
              <h3 class="modal-title" style="margin-top:16px">Verified &amp; Recorded</h3>
              <p class="modal-sub" style="font-size:0.875rem;margin-top:6px">${escapeHtml(modal.successMessage)}</p>
            </div>
          </div>
        </div>
      `;
    }

    const metaMap = {
      'add-stamp': {
        title: 'Verify PIN to Add Stamp',
        subtitle: `Adding stamp ${card.currentStamps + 1} of ${card.stampLimit} for ${customer.fullName}`,
        cta: 'Confirm & Add Stamp',
        icon: ICONS.plus(),
        danger: false,
      },
      'increase-limit': {
        title: 'Increase Stamp Limit',
        subtitle: `Expand ${customer.fullName}'s card above ${card.stampLimit} slots while preserving all ${card.currentStamps} stamps.`,
        cta: 'Verify PIN & Update Limit',
        icon: ICONS.sliders(),
        danger: false,
      },
      'clear-stamp': {
        title: 'Clear Active Stamps',
        subtitle: `Reset ${customer.fullName}'s active ${card.currentStamps} stamps to 0. Previous records stay archived in history.`,
        cta: 'Verify PIN & Clear Stamps',
        icon: ICONS.reset(),
        danger: true,
      },
      'next-cycle': {
        title: 'Redeem Reward & Start Next Cycle',
        subtitle: `Mark Cycle ${card.cycleNumber} reward redeemed for ${customer.fullName} and open Cycle ${card.cycleNumber + 1}.`,
        cta: 'Redeem & Open Next Cycle',
        icon: ICONS.award(16),
        danger: false,
      },
    };

    const meta = metaMap[modal.action];
    const presets = [8, 10, 12].filter((n) => n > card.stampLimit);

    let extraHtml = '';
    if (modal.action === 'add-stamp') {
      extraHtml = `
        <div class="field" style="margin-top:0">
          <label class="field-label" for="modal-note">Purchase Note <span class="field-label-hint">(optional)</span></label>
          <input id="modal-note" name="note" type="text" maxlength="120" value="${escapeHtml(modal.note || '')}" placeholder="e.g. Tailored linen suit · Receipt #1042" class="input" style="margin-top:6px;height:40px" />
        </div>
      `;
    } else if (modal.action === 'increase-limit') {
      extraHtml = `
        <div class="field" style="margin-top:0">
          <p class="field-label" style="margin:0">Select New Stamp Limit (current: ${card.stampLimit})</p>
          ${
            presets.length > 0
              ? `<div class="preset-grid">
                  ${presets
                    .map(
                      (n) => `<button type="button" class="preset-btn ${!modal.customLimit && modal.selectedLimit === n ? 'active' : ''}" data-action="modal-preset" data-value="${n}">${n} Stamps</button>`
                    )
                    .join('')}
                </div>`
              : ''
          }
          <label class="field-label" for="modal-custom-limit" style="margin-top:12px;color:#9e9b93">Or enter a custom limit (${card.stampLimit + 1}–24)</label>
          <input id="modal-custom-limit" name="customLimit" type="number" min="${card.stampLimit + 1}" max="24" value="${escapeHtml(modal.customLimit || '')}" placeholder="Custom (${card.stampLimit + 1}–24)" class="input font-mono tabular-nums" style="margin-top:6px;height:40px" />
        </div>
      `;
    } else if (modal.action === 'clear-stamp') {
      extraHtml = `
        <div class="alert alert-warn" style="margin-top:0">
          ${ICONS.warn()}
          <span>This resets active progress from ${card.currentStamps}/${card.stampLimit} to 0/${card.stampLimit}. All past stamp records stay preserved in the audit history.</span>
        </div>
        <div class="field">
          <label class="field-label" for="modal-reason">Reason for Reset</label>
          <input id="modal-reason" name="reason" type="text" maxlength="140" value="${escapeHtml(modal.reason || '')}" placeholder="e.g. Returned item adjustment" class="input" style="margin-top:6px;height:40px" />
        </div>
        <label class="checkbox-row">
          <input id="modal-confirm-clear" type="checkbox" ${modal.confirmed ? 'checked' : ''} />
          <span>I confirm I want to clear ${escapeHtml(customer.fullName)}&apos;s active stamps and log this action.</span>
        </label>
      `;
    }

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pin-modal-title">
        <div class="modal-card">
          <form id="form-pin-action">
            <div class="modal-head">
              <div class="modal-head-left">
                <div class="modal-icon ${meta.danger ? 'danger' : ''}">${meta.icon}</div>
                <div>
                  <h3 id="pin-modal-title" class="modal-title">${escapeHtml(meta.title)}</h3>
                  <p class="modal-sub">${escapeHtml(meta.subtitle)}</p>
                </div>
              </div>
              <button type="button" class="icon-close" data-action="close-pin-modal" aria-label="Close dialog">${ICONS.close()}</button>
            </div>
            <div class="modal-body">
              ${extraHtml}
              <div class="field" style="${modal.action === 'next-cycle' ? 'margin-top:0' : ''}">
                <label class="field-label" for="modal-pin-input">Stamp Security PIN</label>
                <div class="input-wrap">
                  <span class="input-icon">${ICONS.lock(16)}</span>
                  <input id="modal-pin-input" name="pin" type="password" inputmode="numeric" required maxlength="12" placeholder="Enter Security PIN" class="input input-with-icon input-pin" />
                </div>
              </div>
              ${modal.error ? `<p class="alert alert-error" role="alert">${escapeHtml(modal.error)}</p>` : ''}
            </div>
            <div class="modal-foot">
              <button type="button" class="btn btn-ghost" data-action="close-pin-modal">Cancel</button>
              <button type="submit" class="btn ${meta.danger ? 'btn-danger-solid' : 'btn-gold'}">${escapeHtml(meta.cta)}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderAdminView() {
    if (!state.adminUser) {
      state.view = 'admin-auth';
      return renderAdminAuthView();
    }

    const db = loadDb();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayIso = todayStart.toISOString();

    const stats = [
      { label: 'Total Registered Customers', value: db.Customers.length },
      { label: 'Total Active Cards', value: db.StampCards.filter((c) => c.status === 'active').length },
      { label: 'Total Stamps Given', value: db.StampHistory.filter((s) => s.eventType === 'added').length, gold: true },
      { label: 'Total Completed Cards', value: db.Rewards.length },
      { label: 'Total Rewards Redeemed', value: db.Rewards.filter((r) => r.status === 'redeemed').length },
      { label: "Today's New Customers", value: db.Customers.filter((c) => c.createdAt >= todayIso).length },
    ];

    const selectedDetail = state.adminSelectedCustomerId
      ? getCustomerSnapshot(state.adminSelectedCustomerId)
      : null;

    const breadcrumbText = selectedDetail
      ? `Customers / ${selectedDetail.customer.fullName}`
      : state.adminSection === 'customers'
      ? 'Customer Loyalty Cards'
      : state.adminSection === 'rewards'
      ? 'Completed Cards & Rewards'
      : 'Security & Activity Log';

    let mainHtml = '';

    if (selectedDetail) {
      const { customer, card, stampHistory, rewards } = selectedDetail;
      const isFull = card.currentStamps >= card.stampLimit || card.status === 'completed';

      mainHtml = `
        <button type="button" class="back-link" style="margin-bottom:20px" data-action="close-customer">
          ${ICONS.chevronLeft()}
          <span>Back to All Customers</span>
        </button>

        <div class="detail-header">
          <div>
            <p style="margin:0;font-size:0.75rem;color:#C9A24B">Member ${escapeHtml(customer.memberCode)} · Joined ${escapeHtml(formatShortDate(customer.createdAt))}</p>
            <h1 class="page-title">${escapeHtml(customer.fullName)}</h1>
            <p class="page-meta tabular-nums">${escapeHtml(customer.mobileNumber)} · Lifetime Stamps: ${card.totalLifetimeStamps}</p>
          </div>
          <div class="action-bar">
            ${
              !isFull
                ? `<button type="button" class="btn btn-gold" data-action="open-pin-modal" data-modal="add-stamp">${ICONS.plus()}<span>Add Stamp</span></button>`
                : `<button type="button" class="btn btn-gold" data-action="open-pin-modal" data-modal="next-cycle">${ICONS.award(16)}<span>Redeem &amp; Start Next Cycle</span></button>`
            }
            <button type="button" class="btn btn-outline" ${card.stampLimit >= 24 ? 'disabled' : ''} data-action="open-pin-modal" data-modal="increase-limit">
              ${ICONS.sliders()}
              <span>Increase Stamp Limit</span>
            </button>
            <button type="button" class="btn btn-danger-outline" data-action="open-pin-modal" data-modal="clear-stamp">
              ${ICONS.reset()}
              <span>Clear Stamp</span>
            </button>
          </div>
        </div>

        ${renderStampCardHtml(customer, card, true, state.justStamped)}

        <div class="panel" style="margin-top:32px">
          <div class="panel-head panel-head-flush">
            <div class="segmented-inline">
              <button type="button" class="seg-btn ${state.adminDetailTab === 'stamps' ? 'active' : ''}" data-action="detail-tab" data-tab="stamps">Stamp History (${stampHistory.length})</button>
              <button type="button" class="seg-btn ${state.adminDetailTab === 'rewards' ? 'active' : ''}" data-action="detail-tab" data-tab="rewards">Reward History (${rewards.length})</button>
            </div>
          </div>
          ${
            state.adminDetailTab === 'stamps'
              ? stampHistory.length === 0
                ? `<p style="padding:36px 20px;text-align:center;font-size:0.78rem;color:#8e8b84;margin:0">No stamp records yet for this customer. Click &ldquo;Add Stamp&rdquo; above to issue their first stamp.</p>`
                : `<div class="table-wrap">
                    <table>
                      <thead>
                        <tr><th>Event</th><th>Cycle</th><th>Notes</th><th>Staff</th><th class="right">Date &amp; Time</th></tr>
                      </thead>
                      <tbody>
                        ${stampHistory
                          .map((h) => {
                            const ev =
                              h.eventType === 'added'
                                ? `Stamp ${h.stampNumber}/${h.stampLimitAtTime}`
                                : h.eventType === 'limit_increased'
                                ? `Limit → ${h.stampLimitAtTime}`
                                : h.eventType === 'cycle_started'
                                ? `Cycle ${h.cycleNumber} Started`
                                : 'Stamps Cleared';
                            return `
                              <tr>
                                <td class="nowrap" style="color:#F8F7F4;font-weight:500">${escapeHtml(ev)}</td>
                                <td class="font-mono tabular-nums nowrap">Cycle ${h.cycleNumber}</td>
                                <td>${escapeHtml(h.note)}</td>
                                <td class="nowrap">${escapeHtml(h.adminName)}</td>
                                <td class="right font-mono tabular-nums nowrap" style="color:#8e8b84">${escapeHtml(formatDateTime(h.createdAt))}</td>
                              </tr>
                            `;
                          })
                          .join('')}
                      </tbody>
                    </table>
                  </div>`
              : rewards.length === 0
              ? `<p style="padding:36px 20px;text-align:center;font-size:0.78rem;color:#8e8b84;margin:0">No completed cards or rewards recorded yet.</p>`
              : `<div class="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Reward</th><th>Stamps</th><th>Status</th><th>Completed</th><th class="right">Redeemed</th></tr>
                    </thead>
                    <tbody>
                      ${rewards
                        .map(
                          (r) => `
                          <tr>
                            <td style="color:#F8F7F4;font-weight:500">${escapeHtml(r.rewardTitle)}</td>
                            <td class="font-mono tabular-nums">${r.stampsCompleted}</td>
                            <td class="${r.status === 'ready' ? 'status-gold' : 'status-muted'}">${r.status === 'ready' ? 'Ready to Redeem' : 'Redeemed'}</td>
                            <td class="font-mono tabular-nums nowrap" style="color:#8e8b84">${escapeHtml(formatDateTime(r.completedAt))}</td>
                            <td class="right font-mono tabular-nums nowrap" style="color:#8e8b84">${r.redeemedAt ? escapeHtml(formatDateTime(r.redeemedAt)) : 'Pending'}</td>
                          </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>`
          }
        </div>
      `;
    } else {
      const statsHtml = `
        <section class="metric-strip metric-strip-6" aria-label="Store loyalty metrics">
          ${stats
            .map(
              (s) => `
              <div class="metric-cell">
                <p class="metric-label">${escapeHtml(s.label)}</p>
                <p class="metric-value ${s.gold ? 'gold' : ''} tabular-nums">${s.value}</p>
              </div>`
            )
            .join('')}
        </section>
      `;

      if (state.adminSection === 'customers') {
        mainHtml = `
          ${statsHtml}
          <section class="panel" style="margin-top:32px">
            <div class="toolbar">
              <div class="search-wrap">
                <span class="input-icon">${ICONS.search()}</span>
                <input id="admin-search-input" type="search" value="${escapeHtml(state.adminSearch)}" placeholder="Search customer by name, mobile, or card ID..." aria-label="Search customers" class="input input-with-icon" style="height:40px" />
              </div>
              <div class="segmented-inline">
                ${['all', 'active', 'completed']
                  .map(
                    (tab) => `<button type="button" class="seg-btn ${state.adminStatusFilter === tab ? 'active' : ''}" data-action="status-filter" data-value="${tab}" style="text-transform:capitalize;min-height:34px">${tab}</button>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Customer</th><th>Mobile</th><th>Stamp Progress</th><th>Status</th><th>Completed</th><th class="right">Action</th></tr>
                </thead>
                <tbody id="admin-customers-tbody">${buildCustomersTableBody(db)}</tbody>
              </table>
            </div>
          </section>
        `;
      } else if (state.adminSection === 'rewards') {
        const filteredRewards = db.Rewards.filter((r) =>
          state.adminRewardFilter === 'all' ? true : r.status === state.adminRewardFilter
        );
        mainHtml = `
          ${statsHtml}
          <section class="panel" style="margin-top:32px">
            <div class="panel-head panel-head-flush">
              <div>
                <h2 class="panel-title">Completed Cards &amp; Rewards</h2>
                <p class="panel-sub">All earned customer privileges across every cycle</p>
              </div>
              <div class="segmented-inline">
                ${['all', 'ready', 'redeemed']
                  .map(
                    (tab) => `<button type="button" class="seg-btn ${state.adminRewardFilter === tab ? 'active' : ''}" data-action="reward-filter" data-value="${tab}" style="text-transform:capitalize;min-height:34px">${tab}</button>`
                  )
                  .join('')}
              </div>
            </div>
            ${
              filteredRewards.length === 0
                ? `<p style="padding:48px 20px;text-align:center;font-size:0.78rem;color:#8e8b84;margin:0">No completed rewards in this view yet.</p>`
                : `<div class="table-wrap">
                    <table>
                      <thead><tr><th>Customer</th><th>Reward</th><th>Stamps</th><th>Status</th><th class="right">Completed</th></tr></thead>
                      <tbody>
                        ${filteredRewards
                          .map(
                            (r) => `
                            <tr class="clickable" data-action="open-customer" data-id="${escapeHtml(r.customerId)}">
                              <td><p class="cell-primary" style="font-size:0.82rem">${escapeHtml(r.customerName)}</p><p class="cell-sub tabular-nums">${escapeHtml(r.mobileNumber)}</p></td>
                              <td>${escapeHtml(r.rewardTitle)}</td>
                              <td class="font-mono tabular-nums">${r.stampsCompleted}</td>
                              <td class="${r.status === 'ready' ? 'status-gold' : 'status-muted'}">${r.status === 'ready' ? 'Ready to Redeem' : 'Redeemed'}</td>
                              <td class="right font-mono tabular-nums nowrap" style="color:#8e8b84">${escapeHtml(formatDateTime(r.completedAt))}</td>
                            </tr>`
                          )
                          .join('')}
                      </tbody>
                    </table>
                  </div>`
            }
          </section>
        `;
      } else {
        const labelMap = {
          ADD_STAMP: 'Stamp Added',
          INCREASE_STAMP_LIMIT: 'Limit Increased',
          CLEAR_STAMP: 'Stamps Cleared',
          REDEEM_AND_NEXT_CYCLE: 'Reward Redeemed',
          ADMIN_BOOTSTRAP: 'Owner Setup',
          ADMIN_LOGIN: 'Owner Sign In',
        };
        mainHtml = `
          ${statsHtml}
          <section class="panel" style="margin-top:32px">
            <div class="panel-head panel-head-flush">
              <div>
                <h2 class="panel-title">Activity Audit Log</h2>
                <p class="panel-sub">Permanent record of stamp additions, limit changes, resets, and redemptions</p>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-action="export-backup">${ICONS.download()}<span>Export Backup</span></button>
            </div>
            ${
              db.ActivityLogs.length === 0
                ? `<p style="padding:48px 20px;text-align:center;font-size:0.78rem;color:#8e8b84;margin:0">No activity logged yet.</p>`
                : `<div class="table-wrap">
                    <table>
                      <thead><tr><th>Action</th><th>Details</th><th>Admin</th><th class="right">Timestamp</th></tr></thead>
                      <tbody>
                        ${db.ActivityLogs.map(
                          (entry) => `
                          <tr>
                            <td class="status-gold nowrap">${escapeHtml(labelMap[entry.action] || entry.action)}</td>
                            <td>${escapeHtml(entry.summary)}</td>
                            <td class="font-mono nowrap">@${escapeHtml(entry.adminUsername)}</td>
                            <td class="right font-mono tabular-nums nowrap" style="color:#8e8b84">${escapeHtml(formatDateTime(entry.createdAt))}</td>
                          </tr>`
                        ).join('')}
                      </tbody>
                    </table>
                  </div>`
            }
          </section>
        `;
      }
    }

    return `
      <div class="admin-layout">
        <aside class="admin-sidebar">
          <div>
            <div class="sidebar-brand">
              ${ICONS.monogram('yos-logo-sm')}
              <div>
                <p class="sidebar-brand-title">YOS ADMIN</p>
                <p class="sidebar-brand-sub">Loyalty Console</p>
              </div>
            </div>
            <nav class="sidebar-nav" aria-label="Admin sections">
              <button type="button" class="nav-item ${state.adminSection === 'customers' ? 'active' : ''}" data-action="admin-section" data-section="customers">${ICONS.users(16)}<span>Customers</span></button>
              <button type="button" class="nav-item ${state.adminSection === 'rewards' ? 'active' : ''}" data-action="admin-section" data-section="rewards">${ICONS.award(16)}<span>Rewards</span></button>
              <button type="button" class="nav-item ${state.adminSection === 'activity' ? 'active' : ''}" data-action="admin-section" data-section="activity">${ICONS.activity()}<span>Activity Log</span></button>
            </nav>
          </div>
          <div class="sidebar-footer">
            <p class="sidebar-user-name">${escapeHtml(state.adminUser.displayName)}</p>
            <p class="sidebar-user-meta tabular-nums">${escapeHtml(state.adminUser.mobileNumber || '@' + state.adminUser.username)}</p>
            <div class="sidebar-actions">
              <button type="button" class="btn btn-outline btn-sm btn-block" data-action="export-backup">${ICONS.download()}<span>Export Data</span></button>
              <button type="button" class="btn btn-danger-outline btn-sm btn-block" data-action="admin-logout">${ICONS.logout()}<span>Sign Out</span></button>
            </div>
          </div>
        </aside>

        <div class="admin-main">
          <header class="admin-topbar">
            <div class="admin-breadcrumb">
              <span class="admin-breadcrumb-brand">YOS ADMIN</span>
              <span class="admin-breadcrumb-sep">YOS MEN&apos;S WEAR /</span>
              <span class="admin-breadcrumb-current">${escapeHtml(breadcrumbText)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-shrink:0">
              <button type="button" class="btn btn-outline btn-sm" data-action="admin-refresh">${ICONS.refresh(false)}<span>Refresh</span></button>
              <button type="button" class="btn btn-outline btn-sm mobile-exit-btn" data-action="admin-logout">${ICONS.logout()}<span>Exit</span></button>
            </div>
          </header>

          <div class="admin-mobile-tabs">
            <button type="button" class="seg-btn ${state.adminSection === 'customers' ? 'active' : ''}" data-action="admin-section" data-section="customers">Customers</button>
            <button type="button" class="seg-btn ${state.adminSection === 'rewards' ? 'active' : ''}" data-action="admin-section" data-section="rewards">Rewards</button>
            <button type="button" class="seg-btn ${state.adminSection === 'activity' ? 'active' : ''}" data-action="admin-section" data-section="activity">Activity Log</button>
          </div>

          <main class="admin-content">${mainHtml}</main>
        </div>
      </div>
      ${renderPinModalHtml()}
    `;
  }

  /* ------------------------------------------------------------------------
     Render Engine & Event Delegation
     ------------------------------------------------------------------------ */
  const root = document.getElementById('app');

  function render() {
    if (!root) return;
    if (state.view === 'admin-auth') {
      root.innerHTML = renderAdminAuthView();
    } else if (state.view === 'admin-dashboard') {
      root.innerHTML = renderAdminView();
    } else if (state.view === 'customer') {
      root.innerHTML = renderCustomerView();
    } else {
      root.innerHTML = renderLandingView();
    }

    // Apply compact size classes to inline logo SVGs
    root.querySelectorAll('.yos-logo-lg').forEach((el) => {
      el.style.width = '40px';
      el.style.height = '40px';
      el.style.color = '#C9A24B';
      el.style.flexShrink = '0';
    });
    root.querySelectorAll('.yos-logo-md').forEach((el) => {
      el.style.width = '36px';
      el.style.height = '36px';
      el.style.color = '#C9A24B';
      el.style.flexShrink = '0';
    });
    root.querySelectorAll('.yos-logo-sm').forEach((el) => {
      el.style.width = '32px';
      el.style.height = '32px';
      el.style.color = '#C9A24B';
      el.style.flexShrink = '0';
    });
  }

  function exportBackup() {
    const db = loadDb();
    const safeExport = {
      exportedAt: new Date().toISOString(),
      Customers: db.Customers,
      StampCards: db.StampCards,
      StampHistory: db.StampHistory,
      Rewards: db.Rewards,
      ActivityLogs: db.ActivityLogs,
    };
    const blob = new Blob([JSON.stringify(safeExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yos-menswear-loyalty-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Click delegation
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;

    const action = target.getAttribute('data-action');
    if (action === 'auth-tab') {
      state.authTab = target.getAttribute('data-tab') || 'register';
      state.authError = null;
      state.otpStep = 'phone';
      render();
    } else if (action === 'switch-auth') {
      state.authTab = target.getAttribute('data-tab') || 'register';
      state.authError = null;
      render();
      const el = document.getElementById('member-access');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (action === 'otp-change-phone') {
      state.otpStep = 'phone';
      state.authError = null;
      render();
    } else if (action === 'customer-logout') {
      state.customerId = null;
      state.prevCustomerCard = null;
      state.view = 'landing';
      state.authError = null;
      render();
    } else if (action === 'customer-refresh') {
      render();
    } else if (action === 'open-admin-gate') {
      if (state.adminUser) {
        state.view = 'admin-dashboard';
      } else {
        state.view = 'admin-auth';
        state.adminStep = 'pin-gate';
        state.adminError = null;
      }
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'admin-cancel') {
      if (isAdminHash(window.location.hash)) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      state.view = state.customerId ? 'customer' : 'landing';
      state.adminError = null;
      render();
    } else if (action === 'admin-logout') {
      state.adminUser = null;
      state.adminGateVerified = false;
      state.adminSelectedCustomerId = null;
      state.pinModal = null;
      if (isAdminHash(window.location.hash)) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      state.view = state.customerId ? 'customer' : 'landing';
      render();
    } else if (action === 'admin-refresh') {
      render();
    } else if (action === 'admin-section') {
      state.adminSection = target.getAttribute('data-section') || 'customers';
      state.adminSelectedCustomerId = null;
      render();
    } else if (action === 'status-filter') {
      state.adminStatusFilter = target.getAttribute('data-value') || 'all';
      render();
    } else if (action === 'reward-filter') {
      state.adminRewardFilter = target.getAttribute('data-value') || 'all';
      render();
    } else if (action === 'open-customer') {
      e.stopPropagation();
      const id = target.getAttribute('data-id');
      if (id) {
        state.adminSelectedCustomerId = id;
        state.adminDetailTab = 'stamps';
        render();
      }
    } else if (action === 'close-customer') {
      state.adminSelectedCustomerId = null;
      state.pinModal = null;
      render();
    } else if (action === 'detail-tab') {
      state.adminDetailTab = target.getAttribute('data-tab') || 'stamps';
      render();
    } else if (action === 'open-pin-modal') {
      const modalType = target.getAttribute('data-modal');
      const detail = getCustomerSnapshot(state.adminSelectedCustomerId);
      if (detail && modalType) {
        const limit = detail.card.stampLimit;
        const suggested = limit < 8 ? 8 : limit < 10 ? 10 : limit < 12 ? 12 : Math.min(24, limit + 2);
        state.pinModal = {
          action: modalType,
          error: null,
          successMessage: null,
          selectedLimit: suggested,
          customLimit: '',
          note: '',
          reason: '',
          confirmed: false,
        };
        render();
        const pinInput = document.getElementById('modal-pin-input');
        if (pinInput) pinInput.focus();
      }
    } else if (action === 'close-pin-modal') {
      state.pinModal = null;
      render();
    } else if (action === 'modal-preset' && state.pinModal) {
      state.pinModal.selectedLimit = Number(target.getAttribute('data-value'));
      state.pinModal.customLimit = '';
      render();
    } else if (action === 'export-backup') {
      exportBackup();
    }
  });

  // Input delegation (live search without losing focus)
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'admin-search-input') {
      state.adminSearch = el.value;
      const tbody = document.getElementById('admin-customers-tbody');
      if (tbody) tbody.innerHTML = buildCustomersTableBody(loadDb());
    } else if (el.id === 'login-otp') {
      el.value = el.value.replace(/\D/g, '').slice(0, 6);
    } else if (el.id === 'modal-custom-limit' && state.pinModal) {
      state.pinModal.customLimit = el.value;
    } else if (el.id === 'modal-note' && state.pinModal) {
      state.pinModal.note = el.value;
    } else if (el.id === 'modal-reason' && state.pinModal) {
      state.pinModal.reason = el.value;
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'modal-confirm-clear' && state.pinModal) {
      state.pinModal.confirmed = e.target.checked;
    }
  });

  // Keyboard Escape closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.pinModal) {
      state.pinModal = null;
      render();
    }
  });

  // Form submit delegation
  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (!form || !form.id) return;
    e.preventDefault();

    if (form.id === 'form-register') {
      const fullName = sanitizeText(form.fullName.value, 80);
      const mobile = normalizeMobile(form.mobileNumber.value);
      if (fullName.length < 2) {
        state.authError = 'Please enter your full name (at least 2 characters).';
        render();
        return;
      }
      if (!mobile) {
        state.authError = 'Please enter a valid mobile number (8 to 15 digits).';
        render();
        return;
      }
      const db = loadDb();
      if (db.Customers.some((c) => c.mobileNumber === mobile)) {
        state.authError = 'This mobile number is already registered. Please sign in to view your card.';
        render();
        return;
      }
      const now = new Date().toISOString();
      const memberCode = `YOS-${String(db.Customers.length + 1).padStart(4, '0')}`;
      const customerId = generateId('cust');
      const customer = {
        _id: customerId,
        fullName,
        mobileNumber: mobile,
        memberCode,
        createdAt: now,
        updatedAt: now,
      };
      const card = {
        _id: generateId('card'),
        customerId,
        cardNumber: memberCode,
        currentStamps: 0,
        stampLimit: 6,
        totalLifetimeStamps: 0,
        cycleNumber: 1,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      };
      db.Customers.push(customer);
      db.StampCards.push(card);
      saveDb(db);

      state.customerId = customerId;
      state.prevCustomerCard = { currentStamps: 0, stampLimit: 6, cycleNumber: 1 };
      state.authError = null;
      state.view = 'customer';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (form.id === 'form-request-otp') {
      const raw = form.mobileNumber.value;
      const mobile = normalizeMobile(raw);
      if (!mobile) {
        state.authError = 'Please enter a valid registered mobile number.';
        render();
        return;
      }
      const db = loadDb();
      const inputDigits = raw.replace(/\D/g, '');
      const customer = db.Customers.find((c) => {
        if (c.mobileNumber === mobile) return true;
        const storedDigits = c.mobileNumber.replace(/\D/g, '');
        if (storedDigits.length >= 10 && inputDigits.length >= 10) {
          return storedDigits.slice(-10) === inputDigits.slice(-10);
        }
        return false;
      });
      if (!customer) {
        state.authError = 'No loyalty account found for this mobile number. Create an account first.';
        render();
        return;
      }
      const codeArr = new Uint32Array(1);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(codeArr);
      else codeArr[0] = Math.floor(Math.random() * 900000);
      const otpCode = String(100000 + (codeArr[0] % 900000));
      state.otpMobile = customer.mobileNumber;
      state.activeOtpChallenge = {
        customerId: customer._id,
        codeHash: await sha256Hex(`${customer.mobileNumber}:${otpCode}`),
        expiresAt: Date.now() + 5 * 60 * 1000,
        attempts: 0,
      };
      state.otpMeta = {
        maskedMobile: maskMobile(customer.mobileNumber),
        customerName: customer.fullName,
        previewOtp: otpCode,
      };
      state.otpStep = 'verify';
      state.authError = null;
      render();
    } else if (form.id === 'form-verify-otp') {
      const code = sanitizeText(form.code.value, 6);
      const ch = state.activeOtpChallenge;
      if (!ch) {
        state.authError = 'Please request a verification code first.';
        render();
        return;
      }
      if (Date.now() > ch.expiresAt) {
        state.activeOtpChallenge = null;
        state.authError = 'Verification code expired. Please request a new code.';
        render();
        return;
      }
      if (ch.attempts >= 5) {
        state.activeOtpChallenge = null;
        state.authError = 'Too many failed attempts. Please request a new code.';
        render();
        return;
      }
      const candidate = await sha256Hex(`${state.otpMobile}:${code}`);
      if (!timingSafeEqual(candidate, ch.codeHash)) {
        ch.attempts += 1;
        state.authError = 'Invalid verification code. Please check and try again.';
        render();
        return;
      }
      const snap = getCustomerSnapshot(ch.customerId);
      state.activeOtpChallenge = null;
      if (!snap) {
        state.authError = 'Customer account not found.';
        render();
        return;
      }
      state.customerId = snap.customer._id;
      state.prevCustomerCard = {
        currentStamps: snap.card.currentStamps,
        stampLimit: snap.card.stampLimit,
        cycleNumber: snap.card.cycleNumber,
      };
      state.authError = null;
      state.view = 'customer';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (form.id === 'form-admin-pin') {
      const pin = form.pin.value;
      const ok = await verifySecurityPin(pin);
      if (!ok) {
        state.adminError = 'Incorrect Security PIN.';
        render();
        return;
      }
      const db = loadDb();
      state.adminGateVerified = true;
      state.adminConfigured = db.Admins.length > 0;
      state.adminStep = 'auth';
      state.adminError = null;
      render();
    } else if (form.id === 'form-admin-bootstrap') {
      if (!state.adminGateVerified) {
        state.adminStep = 'pin-gate';
        render();
        return;
      }
      const db = loadDb();
      if (db.Admins.length > 0) {
        state.adminConfigured = true;
        state.adminError = 'An owner account is already registered. Please sign in instead.';
        render();
        return;
      }
      const displayName = sanitizeText(form.displayName.value, 60) || 'Store Owner';
      const mobile = normalizeMobile(form.mobileNumber.value);
      const rawUsername = sanitizeText(form.username.value, 32).toLowerCase();
      const password = form.password.value;
      const confirmPassword = form.confirmPassword.value;

      if (!mobile) {
        state.adminError = 'Please enter a valid owner mobile number (8 to 15 digits).';
        render();
        return;
      }
      const username = rawUsername || mobile.replace(/\D/g, '');
      if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
        state.adminError = 'Username must be 3–32 characters (letters, numbers, dots, underscores, hyphens).';
        render();
        return;
      }
      if (password.length < 6) {
        state.adminError = 'Owner password must be at least 6 characters long.';
        render();
        return;
      }
      if (password !== confirmPassword) {
        state.adminError = 'Passwords do not match.';
        render();
        return;
      }
      const now = new Date().toISOString();
      const adminDoc = {
        _id: generateId('adm'),
        username,
        mobileNumber: mobile,
        displayName,
        passwordHash: await hashPassword(password),
        role: 'admin',
        createdAt: now,
        lastLoginAt: now,
      };
      db.Admins.push(adminDoc);
      logActivity(db, {
        action: 'ADMIN_BOOTSTRAP',
        admin: adminDoc,
        summary: `Store owner "${adminDoc.displayName}" (${adminDoc.mobileNumber}) registered (one-time setup).`,
      });
      saveDb(db);

      state.adminConfigured = true;
      state.adminUser = {
        id: adminDoc._id,
        username: adminDoc.username,
        mobileNumber: adminDoc.mobileNumber,
        displayName: adminDoc.displayName,
      };
      state.adminError = null;
      state.view = 'admin-dashboard';
      render();
    } else if (form.id === 'form-admin-login') {
      if (!state.adminGateVerified) {
        state.adminStep = 'pin-gate';
        render();
        return;
      }
      const rawId = sanitizeText(form.identifier.value, 64);
      const password = form.password.value;
      const lowerId = rawId.toLowerCase();
      const normPhone = normalizeMobile(rawId);
      const inputDigits = rawId.replace(/\D/g, '');

      const db = loadDb();
      let admin = db.Admins.find((a) => a.username === lowerId);
      if (!admin && normPhone) {
        admin = db.Admins.find((a) => a.mobileNumber === normPhone);
      }
      if (!admin && inputDigits.length >= 8) {
        admin = db.Admins.find((a) => {
          if (!a.mobileNumber) return false;
          const stored = a.mobileNumber.replace(/\D/g, '');
          if (stored === inputDigits) return true;
          return stored.length >= 10 && inputDigits.length >= 10 && stored.slice(-10) === inputDigits.slice(-10);
        });
      }

      if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
        state.adminError = 'Invalid mobile number / username or password.';
        render();
        return;
      }

      admin.lastLoginAt = new Date().toISOString();
      logActivity(db, {
        action: 'ADMIN_LOGIN',
        admin,
        summary: `Owner "${admin.displayName}" signed in.`,
      });
      saveDb(db);

      state.adminUser = {
        id: admin._id,
        username: admin.username,
        mobileNumber: admin.mobileNumber,
        displayName: admin.displayName,
      };
      state.adminError = null;
      state.view = 'admin-dashboard';
      render();
    } else if (form.id === 'form-pin-action' && state.pinModal && state.adminUser && state.adminSelectedCustomerId) {
      const modal = state.pinModal;
      const pin = form.pin.value;
      if (pin.trim().length < 4) {
        modal.error = 'Please enter the 4-digit Security PIN.';
        render();
        return;
      }
      if (modal.action === 'clear-stamp' && !modal.confirmed) {
        modal.error = 'Please confirm that you intend to clear the active stamps.';
        render();
        return;
      }
      const pinOk = await verifySecurityPin(pin);
      if (!pinOk) {
        modal.error = 'Invalid Security PIN. Action cancelled.';
        render();
        return;
      }

      const db = loadDb();
      const customer = db.Customers.find((c) => c._id === state.adminSelectedCustomerId);
      const card = db.StampCards.find((sc) => sc.customerId === state.adminSelectedCustomerId);
      if (!customer || !card) {
        modal.error = 'Customer card not found.';
        render();
        return;
      }

      const now = new Date().toISOString();
      let successMsg = 'Action completed.';

      if (modal.action === 'add-stamp') {
        if (card.currentStamps >= card.stampLimit) {
          modal.error = 'This card is already full. Redeem and start the next cycle, or increase the stamp limit.';
          render();
          return;
        }
        const note = sanitizeText(modal.note, 120) || 'In-store purchase verified';
        const nextStamps = card.currentStamps + 1;
        const completed = nextStamps >= card.stampLimit;
        card.currentStamps = nextStamps;
        card.totalLifetimeStamps += 1;
        card.status = completed ? 'completed' : 'active';
        card.lastStampedAt = now;
        card.updatedAt = now;
        if (completed) card.completedAt = now;

        db.StampHistory.push({
          _id: generateId('stmp'),
          customerId: customer._id,
          cardId: card._id,
          cycleNumber: card.cycleNumber,
          stampNumber: nextStamps,
          stampLimitAtTime: card.stampLimit,
          eventType: 'added',
          note,
          adminId: state.adminUser.id,
          adminName: state.adminUser.displayName,
          createdAt: now,
        });

        if (completed) {
          db.Rewards.push({
            _id: generateId('rwd'),
            customerId: customer._id,
            cardId: card._id,
            customerName: customer.fullName,
            mobileNumber: customer.mobileNumber,
            cycleNumber: card.cycleNumber,
            stampsCompleted: card.stampLimit,
            rewardTitle: `Cycle ${card.cycleNumber} YOS Bespoke Privilege`,
            status: 'ready',
            completedAt: now,
          });
        }

        logActivity(db, {
          action: 'ADD_STAMP',
          admin: state.adminUser,
          customer,
          summary: `Added stamp ${nextStamps}/${card.stampLimit} (Cycle ${card.cycleNumber}) for ${customer.fullName}.${completed ? ' Card completed!' : ''}`,
        });
        successMsg = completed
          ? 'Stamp added — Loyalty Card completed!'
          : `Stamp ${nextStamps}/${card.stampLimit} added successfully.`;
        triggerStampPop();
      } else if (modal.action === 'increase-limit') {
        const resolved =
          modal.customLimit && modal.customLimit.trim() !== ''
            ? Number(modal.customLimit.trim())
            : modal.selectedLimit;
        if (!Number.isInteger(resolved) || resolved <= card.stampLimit || resolved > 24) {
          modal.error = `Enter a whole number between ${card.stampLimit + 1} and 24.`;
          render();
          return;
        }
        const prevLimit = card.stampLimit;
        card.stampLimit = resolved;
        card.status = card.currentStamps >= resolved ? 'completed' : 'active';
        card.updatedAt = now;

        db.StampHistory.push({
          _id: generateId('stmp'),
          customerId: customer._id,
          cardId: card._id,
          cycleNumber: card.cycleNumber,
          stampNumber: card.currentStamps,
          stampLimitAtTime: resolved,
          eventType: 'limit_increased',
          note: `Stamp limit expanded from ${prevLimit} to ${resolved} slots (${card.currentStamps} existing stamps preserved).`,
          adminId: state.adminUser.id,
          adminName: state.adminUser.displayName,
          createdAt: now,
        });

        logActivity(db, {
          action: 'INCREASE_STAMP_LIMIT',
          admin: state.adminUser,
          customer,
          summary: `Increased stamp limit for ${customer.fullName} from ${prevLimit} to ${resolved} (preserved ${card.currentStamps} stamps).`,
        });
        successMsg = `Stamp limit updated to ${resolved} slots.`;
      } else if (modal.action === 'clear-stamp') {
        const reason = sanitizeText(modal.reason, 140) || 'Administrative card reset';
        const cleared = card.currentStamps;
        card.currentStamps = 0;
        card.status = 'active';
        card.updatedAt = now;

        db.StampHistory.push({
          _id: generateId('stmp'),
          customerId: customer._id,
          cardId: card._id,
          cycleNumber: card.cycleNumber,
          stampNumber: 0,
          stampLimitAtTime: card.stampLimit,
          eventType: 'cleared',
          note: `Cleared ${cleared} active stamp${cleared === 1 ? '' : 's'} — ${reason}`,
          adminId: state.adminUser.id,
          adminName: state.adminUser.displayName,
          createdAt: now,
        });

        logActivity(db, {
          action: 'CLEAR_STAMP',
          admin: state.adminUser,
          customer,
          summary: `Cleared ${cleared} active stamp${cleared === 1 ? '' : 's'} on ${customer.fullName}'s card (${reason}). Previous records retained in history.`,
        });
        successMsg = `Cleared ${cleared} active stamps. Historical records remain archived.`;
      } else if (modal.action === 'next-cycle') {
        if (card.currentStamps < card.stampLimit) {
          modal.error = 'Card has not reached the required stamps to complete this cycle.';
          render();
          return;
        }
        db.Rewards.forEach((r) => {
          if (r.customerId === customer._id && r.status === 'ready') {
            r.status = 'redeemed';
            r.redeemedAt = now;
            r.redeemedByAdminId = state.adminUser.id;
            r.redeemedByAdminName = state.adminUser.displayName;
          }
        });
        const oldCycle = card.cycleNumber;
        card.currentStamps = 0;
        card.cycleNumber = oldCycle + 1;
        card.status = 'active';
        delete card.completedAt;
        card.updatedAt = now;

        db.StampHistory.push({
          _id: generateId('stmp'),
          customerId: customer._id,
          cardId: card._id,
          cycleNumber: card.cycleNumber,
          stampNumber: 0,
          stampLimitAtTime: card.stampLimit,
          eventType: 'cycle_started',
          note: `Cycle ${oldCycle} reward redeemed. Started Cycle ${card.cycleNumber}.`,
          adminId: state.adminUser.id,
          adminName: state.adminUser.displayName,
          createdAt: now,
        });

        logActivity(db, {
          action: 'REDEEM_AND_NEXT_CYCLE',
          admin: state.adminUser,
          customer,
          summary: `Redeemed Cycle ${oldCycle} reward for ${customer.fullName} and opened Cycle ${card.cycleNumber}.`,
        });
        successMsg = `Reward redeemed and Cycle ${card.cycleNumber} started.`;
      }

      saveDb(db);
      modal.error = null;
      modal.successMessage = successMsg;
      render();
      setTimeout(() => {
        state.pinModal = null;
        render();
      }, 1050);
    }
  });

  // Live cross-tab synchronization via localStorage storage events
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return;
    if (state.view === 'customer' && state.customerId) {
      const snap = getCustomerSnapshot(state.customerId);
      if (snap && state.prevCustomerCard) {
        const next = snap.card;
        const prev = state.prevCustomerCard;
        if (next.currentStamps > prev.currentStamps) {
          triggerStampPop();
          showLiveToast(
            next.currentStamps >= next.stampLimit
              ? `Congratulations! Stamp ${next.currentStamps}/${next.stampLimit} unlocked your YOS reward.`
              : `New stamp recorded (${next.currentStamps}/${next.stampLimit}).`
          );
        } else if (next.stampLimit !== prev.stampLimit) {
          showLiveToast(`Your YOS stamp card capacity was expanded to ${next.stampLimit} stamps.`);
        } else if (next.cycleNumber !== prev.cycleNumber) {
          showLiveToast(`Reward redeemed! Your Cycle ${next.cycleNumber} YOS Stamp Card is now active.`);
        }
        state.prevCustomerCard = {
          currentStamps: next.currentStamps,
          stampLimit: next.stampLimit,
          cycleNumber: next.cycleNumber,
        };
      }
      render();
    } else if (state.view === 'admin-dashboard') {
      render();
    }
  });

  // Direct protected URL hash access (#admin or #staff-portal)
  window.addEventListener('hashchange', () => {
    if (isAdminHash(window.location.hash)) {
      state.view = state.adminUser ? 'admin-dashboard' : 'admin-auth';
      state.adminStep = 'pin-gate';
      state.adminError = null;
      render();
    }
  });

  // Initial render
  render();
})();
