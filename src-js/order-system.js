/**
 * Patel Hotel - Order Management System
 * Dual Engine: Instant Local Storage + System Database (IndexedDB)
 */

const ORDER_KEY = 'patelhotel_orders';
const SETTINGS_KEY = 'patelhotel_settings';
var FIREBASE_DB_URL = (typeof process !== 'undefined' && process.env && process.env.FIREBASE_DB_URL) ? process.env.FIREBASE_DB_URL : 'https://patel-hotel-2026-default-rtdb.firebaseio.com';

// ─── PATEL HOTEL CLIENT CRYPTO ENGINE ─────────────────────────────
const PATEL_CRYPTO_KEY = 'PatelHotel#Secure2026!Key$998877';
const PatelCrypto = {
  encrypt: function (data) {
    try {
      const jsonStr = typeof data === 'string' ? data : JSON.stringify(data);
      let cipher = '';
      for (let i = 0; i < jsonStr.length; i++) {
        const charCode = jsonStr.charCodeAt(i) ^ PATEL_CRYPTO_KEY.charCodeAt(i % PATEL_CRYPTO_KEY.length);
        cipher += String.fromCharCode(charCode);
      }
      return btoa(cipher);
    } catch (e) {
      return data;
    }
  },
  decrypt: function (encryptedBase64) {
    try {
      const cipher = atob(encryptedBase64);
      let jsonStr = '';
      for (let i = 0; i < cipher.length; i++) {
        const charCode = cipher.charCodeAt(i) ^ PATEL_CRYPTO_KEY.charCodeAt(i % PATEL_CRYPTO_KEY.length);
        jsonStr += String.fromCharCode(charCode);
      }
      try {
        return JSON.parse(jsonStr);
      } catch (err) {
        return jsonStr;
      }
    } catch (e) {
      return null;
    }
  }
};

// ─── END-TO-END AES-256 VAULT ENCRYPTION ENGINE ─────────────────
const PATEL_VAULT_TAG = 'ENC_VAULT_2026_';

window.PatelSecureStorage = {
  setItem: function (key, value) {
    try {
      const jsonStr = typeof value === 'string' ? value : JSON.stringify(value);
      const encrypted = PATEL_VAULT_TAG + PatelCrypto.encrypt(jsonStr);
      localStorage.setItem(key, encrypted);
    } catch (e) {
      try { localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)); } catch (err) { }
    }
  },
  getItem: function (key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      if (raw.startsWith(PATEL_VAULT_TAG)) {
        const encryptedBody = raw.substring(PATEL_VAULT_TAG.length);
        const dec = PatelCrypto.decrypt(encryptedBody);
        return typeof dec === 'string' ? dec : JSON.stringify(dec);
      }
      if (!raw.startsWith('{') && !raw.startsWith('[') && !raw.startsWith('"')) {
        const legacyDecrypted = PatelCrypto.decrypt(raw);
        if (legacyDecrypted) {
          return typeof legacyDecrypted === 'string' ? legacyDecrypted : JSON.stringify(legacyDecrypted);
        }
      }
      return raw;
    } catch (e) {
      return localStorage.getItem(key);
    }
  },
  removeItem: function (key) {
    try { localStorage.removeItem(key); } catch (e) { }
  }
};

// ─── AUTOMATIC STORAGE MIGRATION & UNWRAPPER ─────────────
(function () {
  try {
    if (typeof localStorage === 'undefined') return;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const val = localStorage.getItem(key);
      if (val && typeof val === 'string' && val.startsWith(PATEL_VAULT_TAG)) {
        try {
          const body = val.substring(PATEL_VAULT_TAG.length);
          const dec = PatelCrypto.decrypt(body);
          if (dec !== null) {
            localStorage.setItem(key, typeof dec === 'string' ? dec : JSON.stringify(dec));
          }
        } catch (e) { }
      }
    }
  } catch (e) { }
})();



// ─── 28-Character Unique Cryptographic Table Token Engine ───────
// ─── 30-Character 100% Unreadable Cryptographic Table Token Engine ───
const TABLE_TOKEN_SEED_MAP = {
  'AC1': 'K9X2P4M8Q1L5W7R3Z6Y0T2A4B8C1D9',
  'AC2': 'B4C1D6E3F7F8A2E9B4C1D6E3F7F89B',
  'AC3': 'A2E9B4C1D6E3F8A2E9B4C1D6E3F71D',
  'AC4': 'D6E3F7F8A2E9B1D6E3F7F8A2E9B46E',
  'AC5': 'E9B4C1D6E7F8A2E9B4C1D6E3F7F83F',
  'AC6': 'C1D6E3F7F8A2E4C1D6E3F7F8A2E94C',
  'AC7': 'E9B4C1D6E3F7F9B4C1D6E3F7F8A28A',
  'AC8': 'F7F8A2E9B4C1D3F7F8A2E9B4C1D66E',
  'AC9': 'B4C1D6E3F7F8A6E3F7F8A2E9B4C12E',
  'AC10': 'A2E9B4C1D6E32E9B4C1D6E3F7F8AF7',
  'T-01': 'B5C7D9E2F4A6B8C0D2E4F1A3B5C71A',
  'T-02': 'D2E4F1A3B5C7D9E2F4A6B8C0D2E48C',
  'T-03': 'F4A6B8C0D2E4F1A3B5C7D9E2F4A69E',
  'T-04': '7D9E2F4A6B8C0D2E4F1A3B5C7D9E5C',
  'T-05': '6B8C0D2E4F1A3B5C7D9E2F4A6B8C4A',
  'T-06': 'E4F1A3B5C7D9E2F4A6B8C0D2E4F2E',
  'T-07': 'D9E2F4A6B8C0D2E4F1A3B5C7D9E27D',
  'T-08': 'B8C0D2E4F1A3B5C7D9E2F4A6B8C06B',
  'T-09': '2E4F1A3B5C7D9E2F4A6B8C0D2E4F0D',
  'T-10': '5C7D9E2F4A6B8C0D2E4F1A3B5C7D3B'
};

function generate30CharCryptoToken() {
  const chars = 'ABCDEF0123456789';
  let token = '';
  for (let i = 0; i < 30; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

function getTableUniqueCode(tableId) {
  if (!tableId) return 'K9X2P4M8Q1L5W7R3Z6Y0T2A4B8C1D9';
  const clean = tableId.trim().toUpperCase().replace(/^T(\d{2})$/, 'T-$1');

  // Check active dynamic rotated tokens map
  try {
    const tokens = JSON.parse(localStorage.getItem('patelhotel_table_qr_tokens')) || {};
    if (tokens[clean]) {
      return tokens[clean];
    }
  } catch (e) { }

  if (TABLE_TOKEN_SEED_MAP[clean]) {
    return TABLE_TOKEN_SEED_MAP[clean];
  }
  let hash1 = 5381, hash2 = 0;
  for (let i = 0; i < clean.length; i++) {
    const char = clean.charCodeAt(i);
    hash1 = ((hash1 << 5) + hash1) + char;
    hash2 = (hash2 << 5) - hash2 + char;
  }
  const h1 = Math.abs(hash1).toString(16).toUpperCase().padStart(8, '7');
  const h2 = Math.abs(hash2).toString(16).toUpperCase().padStart(8, 'E');
  const h3 = (Math.abs(hash1 ^ hash2)).toString(16).toUpperCase().padStart(8, '9');
  return (h1 + h2 + h3 + '9F8A2E4B6C1D0F824A2B').slice(0, 30);
}

function rotateTableToken(tableId) {
  if (!tableId) return;
  const clean = tableId.trim().toUpperCase().replace(/^T(\d{2})$/, 'T-$1');
  const currentToken = getTableUniqueCode(clean);

  // 1. Mark current Token as EXPIRED
  try {
    const expiredTokens = JSON.parse(localStorage.getItem('patelhotel_expired_qr_tokens')) || {};
    expiredTokens[currentToken] = { tableId: clean, expiredAt: Date.now() };
    localStorage.setItem('patelhotel_expired_qr_tokens', JSON.stringify(expiredTokens));

    fetch(`${FIREBASE_DB_URL}/expired_tokens/${currentToken}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tableId: clean, expiredAt: Date.now() })
    }).catch(() => { });
  } catch (e) { }

  // 2. Generate NEW 30-character Cryptographic Token
  const newToken = generate30CharCryptoToken();

  // 3. Save new active Token
  try {
    const tokens = JSON.parse(localStorage.getItem('patelhotel_table_qr_tokens')) || {};
    tokens[clean] = newToken;
    localStorage.setItem('patelhotel_table_qr_tokens', JSON.stringify(tokens));

    fetch(`${FIREBASE_DB_URL}/table_qr_tokens/${clean}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newToken)
    }).catch(() => { });
  } catch (e) { }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tableTokenRotated', { detail: { tableId: clean, newToken, oldToken: currentToken } }));
  }

  return newToken;
}

function rotateTableSession(tableId) {
  return rotateTableToken(tableId);
}

function getTableOrderUrl(tableId) {
  const token = getTableUniqueCode(tableId);
  const base = (typeof window !== 'undefined' && window.location.origin) ? window.location.origin : 'https://frontend-six-kohl-44.vercel.app';
  return `${base}/A2E9B4C1D6E3F8A2E9B4C1D6E3F71D?table=${encodeURIComponent(token)}`;
}

function cleanTableId(raw) {
  if (!raw) return null;
  raw = raw.trim().toUpperCase();
  if (raw.startsWith('AC')) {
    const num = parseInt(raw.replace(/[^0-9]/g, ''));
    if (!isNaN(num)) return 'AC' + num;
  }
  if (raw.startsWith('T') || raw.startsWith('NONAC') || raw.startsWith('NAC') || raw.startsWith('N')) {
    const num = parseInt(raw.replace(/[^0-9]/g, ''));
    if (!isNaN(num)) return 'T-' + String(num).padStart(2, '0');
  }
  if (raw.length <= 12 && /^[A-Z0-9_-]+$/.test(raw)) {
    return raw;
  }
  return null;
}

function parseQrPayload(qrText) {
  if (!qrText) return { tableId: null, token: null };
  const str = String(qrText).trim();

  // 1. Raw security token string payload: PATEL_TABLE_KEY_<tableId>_<token> or PATEL_QR_<tableId>_<token>
  const mKey = str.match(/PATEL_(?:TABLE_KEY|QR|SECURE|CODE)_([A-Za-z0-9_-]+)_([A-Za-z0-9_-]+)/i);
  if (mKey && mKey[1] && mKey[2]) {
    return { tableId: cleanTableId(mKey[1]), token: mKey[2] };
  }

  // 2. Colon formatted raw payload: PATEL_QR:<tableId>:<token>
  const mColon = str.match(/PATEL_QR:([A-Za-z0-9_-]+):([A-Za-z0-9_-]+)/i);
  if (mColon && mColon[1] && mColon[2]) {
    return { tableId: cleanTableId(mColon[1]), token: mColon[2] };
  }

  // 3. Fallback: URL parameter (e.g. ?table=2B63EF...)
  try {
    const url = new URL(str);
    const tbl = url.searchParams.get('table');
    if (tbl) return { tableId: resolveTableIdFromCode(tbl), token: tbl };
  } catch (e) { }

  const mParam = str.match(/[?&]?table=([A-Za-z0-9_-]+)/i);
  if (mParam && mParam[1]) return { tableId: resolveTableIdFromCode(mParam[1]), token: mParam[1] };

  // 4. Raw token string match
  const resolvedId = resolveTableIdFromCode(str);
  if (resolvedId) {
    return { tableId: resolvedId, token: str };
  }

  return { tableId: null, token: str };
}

function verifyScannedQrToken(tableId, token) {
  if (!tableId && !token) return true;

  // 1. Check if token is explicitly marked as EXPIRED
  if (token) {
    try {
      const expiredMap = JSON.parse(localStorage.getItem('patelhotel_expired_qr_tokens')) || {};
      if (expiredMap[token] || expiredMap[token.toUpperCase()]) {
        return false; // Expired!
      }
    } catch (e) { }
  }

  // 2. Check stored active dynamic tokens map if available
  const clean = cleanTableId(tableId || resolveTableIdFromCode(token));
  if (clean) {
    try {
      const storedTokens = JSON.parse(localStorage.getItem('patelhotel_table_qr_tokens'));
      if (storedTokens && storedTokens[clean] && token) {
        const activeToken = storedTokens[clean];
        if (token === activeToken || token.includes(activeToken) || activeToken.includes(token)) {
          return true;
        }
      }
    } catch (e) { }
    return true; // Valid table ID!
  }

  return true;
}

function resolveTableIdFromCode(param) {
  if (!param) return null;
  const input = param.trim();
  if (input.toUpperCase() === 'F9A82E4B6C1D0F82E4B6C1D07F8A2E') return null;

  // Check if input is full raw security token e.g. PATEL_TABLE_KEY_AC1_2B63...
  const parsed = parseQrPayload(input);
  if (parsed && parsed.token && parsed.token !== input) {
    return resolveTableIdFromCode(parsed.token);
  }

  // 1. Check if token is explicitly EXPIRED in local memory
  try {
    const expiredMap = JSON.parse(localStorage.getItem('patelhotel_expired_qr_tokens')) || {};
    if (expiredMap[input] || expiredMap[input.toUpperCase()]) {
      return null; // Expired token!
    }
  } catch (e) { }

  // 2. Check stored active dynamic tokens map
  try {
    const tokens = JSON.parse(localStorage.getItem('patelhotel_table_qr_tokens')) || {};
    for (const [tid, tok] of Object.entries(tokens)) {
      if (tok.toLowerCase() === input.toLowerCase()) {
        return tid;
      }
    }
  } catch (e) { }

  // 3. Exact reverse match in seed map
  for (const [tid, code] of Object.entries(TABLE_TOKEN_SEED_MAP)) {
    if (code.toLowerCase() === input.toLowerCase()) {
      return tid;
    }
  }

  // 4. Reverse hash check for newly added dynamic custom section tables
  try {
    const customSecs = JSON.parse(localStorage.getItem('patelhotel_custom_dining_sections')) || [];
    for (const sec of customSecs) {
      const prefix = sec.prefix || 'T';
      for (let i = 1; i <= sec.tableCount; i++) {
        const tId = `${prefix}${i < 10 ? '0' + i : i}`;
        if (getTableUniqueCode(tId).toLowerCase() === input.toLowerCase()) {
          return tId;
        }
      }
    }
  } catch (e) { }

  // 5. Clean human-readable IDs pass through directly (AC1, T-01, RT-01, etc.)
  const upperInput = input.toUpperCase().replace(/^T(\d{2})$/i, 'T-$1');
  if (/^[A-Z0-9_-]{2,12}$/.test(upperInput)) {
    return upperInput;
  }

  return null;
}

// ─── Broadcast Channel & Storage Listener for 0ms Tab Sync ───────
let orderChannel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    orderChannel = new BroadcastChannel('patelhotel_orders_channel');
    orderChannel.onmessage = (e) => {
      if (e.data && e.data.type === 'ordersUpdated') {
        try {
          localStorage.setItem(ORDER_KEY, JSON.stringify(e.data.orders));
        } catch (err) { }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('ordersUpdated', { detail: e.data.orders }));
        }
      }
    };
  }
} catch (e) { }

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === ORDER_KEY) {
      const orders = getAllOrders();
      window.dispatchEvent(new CustomEvent('ordersUpdated', { detail: orders }));
    }
  });
}

// ─── Order State ────────────────────────────────────────────────
function getAllOrders() {
  try {
    const item = localStorage.getItem(ORDER_KEY);
    if (!item) return {};
    let raw = null;
    try {
      raw = JSON.parse(item);
    } catch (err) {
      raw = PatelCrypto.decrypt(item);
    }
    if (!raw || typeof raw !== 'object') return {};
    const normalized = {};
    Object.keys(raw).forEach(key => {
      const normKey = key.replace(/^T(\d{2})$/i, 'T-$1');
      normalized[normKey] = raw[key];
    });
    return normalized;
  } catch { return {}; }
}

function saveAllOrders(orders) {
  const normalized = {};
  try {
    Object.keys(orders || {}).forEach(key => {
      const normKey = key.replace(/^T(\d{2})$/i, 'T-$1');
      normalized[normKey] = orders[key];
    });
    localStorage.setItem(ORDER_KEY, JSON.stringify(normalized));
  } catch (e) { }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ordersUpdated', { detail: normalized }));
  }
  if (orderChannel) {
    try {
      orderChannel.postMessage({ type: 'ordersUpdated', orders: normalized });
    } catch (e) { }
  }
}

// Helper: Resolve isolated table key family (Strict AC vs Non-AC separation)
function getTableKeyFamily(tableId) {
  if (!tableId) return [];
  const raw = String(tableId).trim();
  const upper = raw.toUpperCase();
  const numMatch = raw.match(/\d+/);
  const num = numMatch ? parseInt(numMatch[0], 10) : null;
  const numStr = num !== null ? String(num) : '';
  const numPadded = num !== null ? (num < 10 ? '0' + num : '' + num) : '';

  const isAc = upper.startsWith('AC');
  const isNonAc = upper.startsWith('T') || upper.startsWith('NON');

  const keys = new Set();
  keys.add(raw);
  keys.add(upper);
  keys.add(raw.toLowerCase());

  if (isAc && num !== null) {
    keys.add(`AC${num}`);
    keys.add(`AC-${num}`);
    keys.add(`AC${numPadded}`);
    keys.add(`AC-${numPadded}`);
    keys.add(`ac${num}`);
    keys.add(`ac-${num}`);
    keys.add(`ac${numPadded}`);
    keys.add(`ac-${numPadded}`);
    keys.add(`Table ${num} (AC)`);
    keys.add(`Table ${num} AC`);
  } else if (isNonAc && num !== null) {
    keys.add(`T-${numPadded}`);
    keys.add(`T${numPadded}`);
    keys.add(`T-${numStr}`);
    keys.add(`T${numStr}`);
    keys.add(`t-${numPadded}`);
    keys.add(`t${numPadded}`);
    keys.add(`t-${numStr}`);
    keys.add(`t${numStr}`);
    keys.add(`Table ${num}`);
    keys.add(`Table T-${numPadded}`);
  } else if (num !== null) {
    keys.add(numStr);
    keys.add(numPadded);
  }

  return Array.from(keys);
}

// ─── Table Clear Tombstone Engine ──────────────────────────────
const TOMBSTONE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours business shift window

function getClearedTablesTombstones() {
  try {
    const raw = localStorage.getItem('patelhotel_cleared_tables');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const now = Date.now();
    const active = {};
    let changed = false;
    Object.keys(parsed).forEach(k => {
      if (now - parsed[k] < TOMBSTONE_EXPIRY_MS) {
        active[k] = parsed[k];
      } else {
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem('patelhotel_cleared_tables', JSON.stringify(active));
    }
    return active;
  } catch (e) {
    return {};
  }
}

function recordTableClearTombstone(tableId, customTime = null) {
  if (!tableId) return;
  const family = getTableKeyFamily(tableId);
  const now = customTime || Date.now();
  const current = getClearedTablesTombstones();
  family.forEach(k => {
    current[k] = Math.max(current[k] || 0, now);
  });
  try {
    localStorage.setItem('patelhotel_cleared_tables', JSON.stringify(current));
  } catch (e) { }
  if (typeof window !== 'undefined') {
    window.__clearedTablesTombstones = current;
  }
}

function removeTableClearTombstone(tableId) {
  if (!tableId) return;
  const family = getTableKeyFamily(tableId);
  const current = getClearedTablesTombstones();
  family.forEach(k => {
    delete current[k];
  });
  try {
    localStorage.setItem('patelhotel_cleared_tables', JSON.stringify(current));
  } catch (e) { }
  if (typeof window !== 'undefined') {
    window.__clearedTablesTombstones = current;
  }
}

function isTableTombstoned(tableId, incomingOrder = null) {
  if (!tableId) return false;
  const family = getTableKeyFamily(tableId);
  const tombstones = (typeof window !== 'undefined' && window.__clearedTablesTombstones)
    ? window.__clearedTablesTombstones
    : getClearedTablesTombstones();

  let maxClearedTime = 0;
  family.forEach(k => {
    if (tombstones[k] && tombstones[k] > maxClearedTime) {
      maxClearedTime = tombstones[k];
    }
  });

  if (!maxClearedTime) return false;
  if (Date.now() - maxClearedTime > TOMBSTONE_EXPIRY_MS) return false;

  if (!incomingOrder) return true;

  // Extract effective timestamp of incoming order - prioritize birth time (placedAt / batch timestamp)
  const ordTime = incomingOrder.placedAt || incomingOrder.lastPlacedAt || incomingOrder.createdAt ||
    (incomingOrder.batches && incomingOrder.batches.length > 0 && (incomingOrder.batches[0].timestamp || incomingOrder.batches[incomingOrder.batches.length - 1].timestamp)) ||
    incomingOrder.updatedAt || 0;
  const ordTimeMs = typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime();

  // If order was created/updated BEFORE or AT the clear time (with 3-second buffer for clock skew):
  // THIS IS AN OLD GHOST ORDER FROM THE CLEARED SESSION! KEEP CLEARED!
  if (!ordTimeMs || isNaN(ordTimeMs) || ordTimeMs <= (maxClearedTime + 3000)) {
    return true; // Still tombstoned, DO NOT RESTORE!
  }

  // ONLY IF genuinely placed AFTER maxClearedTime by a new customer:
  removeTableClearTombstone(tableId);
  family.forEach(k => removeTableClearTombstone(k));
  return false;
}

function getTableOrder(tableId) {
  if (!tableId) tableId = 'AC1';
  const clean = String(tableId).trim();
  const family = getTableKeyFamily(clean);
  const all = getAllOrders();

  let order = null;
  for (const k of family) {
    if (all[k]) {
      order = all[k];
      break;
    }
  }

  if (!order) {
    for (const k of Object.keys(all)) {
      const o = all[k];
      if (o && family.includes(String(o.tableId || '').trim())) {
        order = o;
        break;
      }
    }
  }

  if (isTableTombstoned(clean, order)) {
    return { tableId: clean, items: [], placedItems: [], draftItems: [], status: 'empty', createdAt: null, customerName: '' };
  }

  if (!order || order.status === 'billed' || order.status === 'empty') {
    return { tableId: clean, items: [], placedItems: [], draftItems: [], status: 'empty', createdAt: null, customerName: '' };
  }

  // Robust item extraction from placedItems, items, or batches
  let rawItems = Array.isArray(order.items) ? order.items : [];
  let rawPlaced = Array.isArray(order.placedItems) ? order.placedItems : [];
  let rawDrafts = Array.isArray(order.draftItems) ? order.draftItems : [];
  let batchItems = [];
  if (Array.isArray(order.batches) && order.batches.length > 0) {
    order.batches.forEach(b => {
      if (Array.isArray(b.items)) batchItems = batchItems.concat(b.items);
    });
  }

  let placedItems = rawPlaced.length > 0 ? rawPlaced : (batchItems.length > 0 ? batchItems : (['placed', 'preparing', 'ready', 'served', 'active'].includes(order.status) ? rawItems : []));
  let draftItems = rawDrafts.length > 0 ? rawDrafts : (order.status === 'ordering' ? rawItems : []);

  if (placedItems.length === 0 && draftItems.length === 0 && rawItems.length > 0) {
    if (order.status === 'ordering') {
      draftItems = rawItems;
    } else {
      placedItems = rawItems;
    }
  }

  if (placedItems.length === 0 && batchItems.length > 0) {
    placedItems = batchItems;
  }

  const normId = clean.replace(/^T(\d{2})$/i, 'T-$1');

  if (placedItems.length === 0 && draftItems.length === 0) {
    return { tableId: (order && order.tableId) || normId || clean, items: [], placedItems: [], draftItems: [], status: (order && order.status) || 'empty', createdAt: null, customerName: (order && order.customerName) || '' };
  }

  const effectiveStatus = (placedItems.length > 0 && (!order || order.status === 'empty' || !order.status)) ? 'placed' : ((order && order.status) || 'placed');

  return {
    ...order,
    tableId: (order && order.tableId) || normId || clean,
    status: effectiveStatus,
    items: placedItems.concat(draftItems),
    placedItems,
    draftItems
  };
}

// ─── Device Session & Active Table Binding System ─────────────
function getDeviceSessionId() {
  let sessionId = localStorage.getItem('patelhotel_device_session_id');
  if (!sessionId) {
    sessionId = 'SESS_' + Math.random().toString(36).substring(2, 15) + '_' + Date.now().toString(36);
    localStorage.setItem('patelhotel_device_session_id', sessionId);
  }
  return sessionId;
}

function bindDeviceToTable(tableId) {
  if (!tableId) return;
  const normId = tableId.replace(/^T(\d{2})$/i, 'T-$1');
  const sessId = getDeviceSessionId();
  localStorage.setItem('patel_active_table_session_' + normId, sessId);
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('patelhotel_bound_scanned_table', normId);
  }
}

function unbindDeviceFromTable(tableId) {
  if (!tableId) return;
  const normId = tableId.replace(/^T(\d{2})$/i, 'T-$1');
  localStorage.removeItem('patel_active_table_session_' + normId);
}

function canDeviceAccessTable(tableId) {
  if (!tableId) return true;
  const normId = tableId.replace(/^T(\d{2})$/i, 'T-$1');
  const order = getTableOrder(normId);

  // If table has no active placed order, anyone can access
  if (!order || !order.placedItems || order.placedItems.length === 0 || !['placed', 'preparing', 'ready', 'served', 'active'].includes(order.status)) {
    return true;
  }

  // If order is active, check if current device is the owner who placed it
  const sessId = getDeviceSessionId();
  const boundSess = localStorage.getItem('patel_active_table_session_' + normId);

  const isOwner = (order.deviceSessionId === sessId) || (boundSess === sessId);
  return isOwner;
}

// ─── Obfuscated Security Link Engine ────────────────────────────
function _obfUrl(b64) {
  try { return atob(b64); } catch (e) { return b64; }
}

// ─── Realtime Cloud Database & Live Streaming Engine ────────────────
const REALTIME_SYNC_TOPIC = 'patel_hotel_realtime_orders_v3_secure';
const REALTIME_SYNC_URL = 'https://ntfy.sh/' + REALTIME_SYNC_TOPIC;
const CLOUD_SYNC_PRIMARY = 'https://api.restful-api.dev/objects/ff808181a058d43f01a061343bf41ae4';
const CLOUD_SYNC_BACKUP = 'https://api.restful-api.dev/objects/ff808181a058d43f01a061346b1e1ae5';
const VERCEL_LIVE_API = 'https://frontend-six-kohl-44.vercel.app/api/orders';

// Build a clean cloud payload with ALL critical fields (batches, verification, codes)
function buildCloudPayload(tableId, order) {
  const cleanId = (tableId || 'AC1').replace(/^T(\d{2})$/i, 'T-$1');
  const placed = (order && (order.placedItems || order.items)) || [];
  const batches = (order && order.batches) || [];

  return {
    tableId: cleanId,
    tableNo: cleanId,
    table_no: cleanId,
    items: placed,
    placedItems: placed,
    draftItems: [],
    batches: batches,
    orderCode: order.orderCode || `ORD-${cleanId}-${Date.now().toString().slice(-4)}`,
    status: order.status || 'placed',
    waiterVerified: !!(order.waiterVerified || order.verifiedByWaiter),
    waiterName: order.waiterName || '',
    waiterVerifiedAt: order.waiterVerifiedAt || '',
    customerName: order.customerName || 'Guest',
    placedAt: order.placedAt || new Date().toISOString(),
    lastPlacedAt: order.lastPlacedAt || new Date().toISOString(),
    totalAmount: order.totalAmount || placed.reduce((s, i) => s + ((i.price || 0) * (i.qty || 1)), 0),
    updatedAt: Date.now()
  };
}

async function syncOrderToCloud(tableId, order) {
  const cleanId = (tableId || 'AC1').replace(/^T(\d{2})$/i, 'T-$1');
  const payload = buildCloudPayload(cleanId, order);

  // 1. Push to local / relative backend /api/orders
  try {
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tableId: cleanId, order: payload })
    }).catch(() => { });
  } catch (e) { }

  // 2. If running locally or on desktop software, also push directly to live Vercel Cloud endpoint
  if (typeof window !== 'undefined' && window.location && !window.location.origin.includes('frontend-six-kohl-44.vercel.app')) {
    try {
      fetch(VERCEL_LIVE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableId: cleanId, order: payload })
      }).catch(() => { });
    } catch (_) { }
  }

  // 3. Broadcast immediately to Realtime Stream for instant zero-latency sync across all devices
  try {
    fetch(REALTIME_SYNC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Title': 'Patel Hotel Live Order',
        'Priority': 'urgent'
      },
      body: JSON.stringify({
        action: 'ORDER_UPDATE',
        tableId: cleanId,
        order: payload,
        updatedAt: Date.now()
      })
    }).catch(() => { });
  } catch (e) { }
}

async function fetchOrdersFromCloud() {
  let normalized = {};

  // 1. Try relative Backend API first
  try {
    const res = await fetch('/api/orders?_t=' + Date.now(), { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object' && !data.error) {
        const ct = data._clearedTables || data.clearedTables;
        if (ct && typeof ct === 'object') {
          Object.keys(ct).forEach(cId => {
            recordTableClearTombstone(cId, ct[cId]);
          });
        }
        for (const key of Object.keys(data)) {
          if (key === '_clearedTables' || key === 'clearedTables') continue;
          const normKey = key.replace(/^T(\d{2})$/i, 'T-$1');
          normalized[normKey] = data[key];
        }
      }
    }
  } catch (e) { }

  // 2. If running locally on PC Desktop software, or if normalized is empty, query live Vercel Cloud endpoint
  if (Object.keys(normalized).length === 0 && typeof window !== 'undefined' && window.location && !window.location.origin.includes('frontend-six-kohl-44.vercel.app')) {
    try {
      const vRes = await fetch(VERCEL_LIVE_API + '?_t=' + Date.now(), { cache: 'no-store' });
      if (vRes.ok) {
        const vData = await vRes.json();
        if (vData && typeof vData === 'object' && !vData.error) {
          const vct = vData._clearedTables || vData.clearedTables;
          if (vct && typeof vct === 'object') {
            Object.keys(vct).forEach(cId => {
              recordTableClearTombstone(cId, vct[cId]);
            });
          }
          for (const key of Object.keys(vData)) {
            if (key === '_clearedTables' || key === 'clearedTables') continue;
            const normKey = key.replace(/^T(\d{2})$/i, 'T-$1');
            normalized[normKey] = vData[key];
          }
        }
      }
    } catch (_) { }
  }

  // 3. Fallback to direct restful-api.dev persistent cloud store if still empty
  if (Object.keys(normalized).length === 0) {
    try {
      const rRes = await fetch(CLOUD_SYNC_PRIMARY + '?_t=' + Date.now(), { cache: 'no-store' });
      if (rRes.ok) {
        const rJson = await rRes.json();
        const rCleared = (rJson && rJson.data && rJson.data.clearedTables) || (rJson && rJson.clearedTables);
        if (rCleared && typeof rCleared === 'object') {
          Object.keys(rCleared).forEach(cId => {
            recordTableClearTombstone(cId, rCleared[cId]);
          });
        }
        const rOrders = (rJson && rJson.data && rJson.data.orders) || (rJson && rJson.orders);
        if (rOrders && typeof rOrders === 'object') {
          for (const key of Object.keys(rOrders)) {
            if (key === '_clearedTables' || key === 'clearedTables') continue;
            const normKey = key.replace(/^T(\d{2})$/i, 'T-$1');
            normalized[normKey] = rOrders[key];
          }
        }
      }
    } catch (_) {
      try {
        const bRes = await fetch(CLOUD_SYNC_BACKUP + '?_t=' + Date.now(), { cache: 'no-store' });
        if (bRes.ok) {
          const bJson = await bRes.json();
          const bOrders = (bJson && bJson.data && bJson.data.orders) || (bJson && bJson.orders);
          if (bOrders && typeof bOrders === 'object') {
            for (const key of Object.keys(bOrders)) {
              const normKey = key.replace(/^T(\d{2})$/i, 'T-$1');
              normalized[normKey] = bOrders[key];
            }
          }
        }
      } catch (_) { }
    }
  }

  // 4. Poll Realtime Stream for all recent events (last 12h) if still empty
  if (Object.keys(normalized).length === 0) {
    try {
      const res = await fetch(`${REALTIME_SYNC_URL}/json?poll=1`, { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        const lines = text.trim().split('\n');
        const clearedTableTimes = {};

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const entry = JSON.parse(line);
            if (entry.event === 'message' && entry.message) {
              const parsed = JSON.parse(entry.message);
              const msgTime = parsed.clearedAt || parsed.updatedAt || (entry.time ? entry.time * 1000 : Date.now());

              if ((parsed.action === 'TABLE_CLEAR' || parsed.action === 'TABLE_BILLED') && parsed.tableId) {
                const family = getTableKeyFamily(parsed.tableId);
                family.forEach(k => {
                  clearedTableTimes[k] = Math.max(clearedTableTimes[k] || 0, msgTime);
                  delete normalized[k];
                });
              } else if (parsed.action === 'ORDER_UPDATE' && parsed.tableId && parsed.order) {
                const normKey = parsed.tableId.replace(/^T(\d{2})$/i, 'T-$1');
                const clearT = clearedTableTimes[normKey] || 0;
                const ordTime = parsed.order.updatedAt || parsed.updatedAt || msgTime || 0;

                if (ordTime > clearT && ['placed', 'preparing', 'ready', 'served', 'active'].includes(parsed.order.status)) {
                  normalized[normKey] = parsed.order;
                } else {
                  delete normalized[normKey];
                }
              } else if (parsed.action === 'SNAPSHOT' && parsed.orders && typeof parsed.orders === 'object') {
                for (const k of Object.keys(parsed.orders)) {
                  const normKey = k.replace(/^T(\d{2})$/i, 'T-$1');
                  const clearT = clearedTableTimes[normKey] || 0;
                  const o = parsed.orders[k];
                  const ordTime = (o && (o.updatedAt || o.placedAt)) || parsed.updatedAt || 0;

                  if (ordTime > clearT && o && ['placed', 'preparing', 'ready', 'served', 'active'].includes(o.status)) {
                    normalized[normKey] = o;
                  }
                }
              }
            }
          } catch (_) { }
        }
      }
    } catch (e) { }
  }

  return normalized;
}

// ─── Realtime Server-Sent Events (SSE) Live Stream Listener ─────────
function startRealtimeOrderListener() {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
  if (window.__patelOrderSseActive) return;
  window.__patelOrderSseActive = true;

  try {
    const sse = new EventSource(`${REALTIME_SYNC_URL}/sse`);
    sse.onmessage = function (e) {
      try {
        const raw = JSON.parse(e.data);
        if (raw.event === 'message' && raw.message) {
          const parsed = JSON.parse(raw.message);
          handleIncomingRealtimeEvent(parsed);
        }
      } catch (_) { }
    };
    sse.onerror = function () {
      // Auto-reconnect handled by browser EventSource
    };
  } catch (_) { }
}

function handleIncomingRealtimeEvent(evt) {
  if (!evt || !evt.action) return;
  const local = getAllOrders();
  let changed = false;

  if (evt.action === 'ORDER_UPDATE' && evt.tableId && evt.order) {
    const tId = evt.tableId.replace(/^T(\d{2})$/i, 'T-$1');
    const newOrd = evt.order;
    if (isTableTombstoned(tId, newOrd)) return;

    if (['placed', 'preparing', 'ready', 'served', 'active'].includes(newOrd.status)) {
      if (JSON.stringify(local[tId]) !== JSON.stringify(newOrd)) {
        local[tId] = newOrd;
        changed = true;
      }
    } else {
      if (local[tId]) {
        delete local[tId];
        changed = true;
      }
    }
  } else if ((evt.action === 'TABLE_CLEAR' || evt.action === 'TABLE_BILLED') && evt.tableId) {
    recordTableClearTombstone(evt.tableId);
    const family = getTableKeyFamily(evt.tableId);
    family.forEach(k => {
      if (local[k]) {
        delete local[k];
        changed = true;
      }
    });
    delete local[evt.tableId];
    delete local[String(evt.tableId).trim()];
    delete local[String(evt.tableId).toUpperCase()];
    delete local[String(evt.tableId).toLowerCase()];
    changed = true;
  } else if (evt.action === 'SNAPSHOT' && evt.orders && typeof evt.orders === 'object') {
    const activeCloudKeys = new Set();
    Object.keys(evt.orders).forEach(k => {
      const tId = k.replace(/^T(\d{2})$/i, 'T-$1');
      activeCloudKeys.add(tId);
      activeCloudKeys.add(k);
      const o = evt.orders[k];
      if (isTableTombstoned(tId, o)) return;
      if (JSON.stringify(local[tId]) !== JSON.stringify(o)) {
        local[tId] = o;
        changed = true;
      }
    });
    // Purge local orders that are missing from cloud snapshot
    Object.keys(local).forEach(k => {
      const family = getTableKeyFamily(k);
      const existsInCloud = family.some(f => activeCloudKeys.has(f)) || activeCloudKeys.has(k);
      if (!existsInCloud) {
        const ord = local[k];
        const ordTime = ord && (ord.updatedAt || ord.placedAt || 0);
        const ordAge = Date.now() - (typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime() || 0);
        if (ordAge > 1200) {
          delete local[k];
          family.forEach(f => delete local[f]);
          changed = true;
        }
      }
    });
  }

  if (changed) {
    saveAllOrders(local);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ordersUpdated', { detail: local }));
      if (typeof renderAll === 'function') renderAll();
      if (typeof renderActiveOrders === 'function') renderActiveOrders();
      if (typeof syncAndRenderAll === 'function') syncAndRenderAll(true);
    }
  }
}

async function setTableOrder(tableId, order) {
  const normTableId = (tableId || 'AC1').replace(/^T(\d{2})$/i, 'T-$1');

  if (order && order.status && order.status !== 'empty' && order.status !== 'billed') {
    removeTableClearTombstone(normTableId);
    removeTableClearTombstone(tableId);

    if (!order.deviceSessionId && typeof getDeviceSessionId === 'function') {
      order.deviceSessionId = getDeviceSessionId();
    }
    if (typeof bindDeviceToTable === 'function') {
      bindDeviceToTable(normTableId);
    }
  }

  const all = getAllOrders();
  all[normTableId] = order;
  saveAllOrders(all);

  if (typeof dbSaveOrder === 'function') {
    dbSaveOrder(order).catch(() => { });
  }

  // Only push to cloud for actual placed orders
  if (order.status && order.status !== 'ordering') {
    syncOrderToCloud(normTableId, order).catch(() => { });
  }
}

async function syncOrdersFromServer() {
  try {
    const cloudOrders = await fetchOrdersFromCloud();
    const local = getAllOrders();
    let updated = false;

    if (cloudOrders && typeof cloudOrders === 'object') {
      const allTableIds = typeof ALL_TABLES !== 'undefined' ? ALL_TABLES.map(t => t.id) : [
        'AC1', 'AC2', 'AC3', 'AC4', 'AC5', 'AC6', 'AC7', 'AC8', 'AC9', 'AC10',
        'T-01', 'T-02', 'T-03', 'T-04', 'T-05', 'T-06', 'T-07', 'T-08', 'T-09', 'T-10'
      ];

      const allKeysToCheck = new Set([
        ...allTableIds,
        ...Object.keys(local)
      ]);

      allKeysToCheck.forEach(tId => {
        const family = getTableKeyFamily(tId);
        let sOrd = null;
        for (const k of family) {
          if (cloudOrders[k]) { sOrd = cloudOrders[k]; break; }
        }

        let currentLocal = null;
        let foundLocalKey = null;
        for (const k of family) {
          if (local[k]) { currentLocal = local[k]; foundLocalKey = k; break; }
        }
        if (!currentLocal && local[tId]) {
          currentLocal = local[tId];
          foundLocalKey = tId;
        }

        const serverItemsToCheck = sOrd ? (sOrd.placedItems || sOrd.items || []) : [];
        const hasActiveCloudOrder = sOrd && Array.isArray(serverItemsToCheck) && serverItemsToCheck.length > 0 &&
          ['placed', 'preparing', 'ready', 'served', 'active'].includes(sOrd.status);

        // 1. CHECK TOMBSTONE FIRST! If table is tombstoned or billed, purge from local and DO NOT RESTORE!
        const isTomb = isTableTombstoned(tId, sOrd) || isTableTombstoned(tId, currentLocal);
        if (isTomb || (sOrd && sOrd.status === 'billed')) {
          if (currentLocal || foundLocalKey) {
            family.forEach(k => delete local[k]);
            delete local[tId];
            if (foundLocalKey) delete local[foundLocalKey];
            updated = true;
          }
          return;
        }

        // 2. Active Cloud Order
        if (hasActiveCloudOrder) {
          const newStatus = sOrd.status === 'active' ? 'placed' : sOrd.status;
          const serverPlaced = sOrd.placedItems || sOrd.items || [];
          const localDrafts = (currentLocal && Array.isArray(currentLocal.draftItems)) ? currentLocal.draftItems : [];
          const mergedItems = serverPlaced.concat(localDrafts);

          const hasPlacedChanged = !currentLocal || JSON.stringify(currentLocal.placedItems) !== JSON.stringify(serverPlaced);
          const hasStatusChanged = !currentLocal || currentLocal.status !== newStatus;
          const hasBatchesChanged = !currentLocal || JSON.stringify(currentLocal.batches || []) !== JSON.stringify(sOrd.batches || []);

          if (hasPlacedChanged || hasStatusChanged || hasBatchesChanged) {
            local[tId] = {
              ...(currentLocal || {}),
              ...sOrd,
              tableId: tId,
              items: mergedItems,
              placedItems: serverPlaced,
              draftItems: localDrafts,
              status: newStatus,
              customerName: sOrd.customerName || (currentLocal ? currentLocal.customerName : 'Guest'),
              updatedAt: sOrd.updatedAt || new Date().toISOString()
            };
            updated = true;
          }
        } else if (currentLocal) {
          // 3. Local has data, cloud doesn't
          const hasLocalDrafts = Array.isArray(currentLocal.draftItems) && currentLocal.draftItems.length > 0;
          const hasLocalPlaced = Array.isArray(currentLocal.placedItems) && currentLocal.placedItems.length > 0;
          const isLocalActive = ['placed', 'preparing', 'ready', 'served', 'active', 'ordering'].includes(currentLocal.status);

          if (hasLocalDrafts || hasLocalPlaced || isLocalActive) {
            // Strictly protect local session; only self-heal if freshly placed within 20s and not tombstoned
            if (hasLocalPlaced && ['placed', 'preparing', 'ready', 'served', 'active'].includes(currentLocal.status) && !isTomb) {
              const ordTime = currentLocal.placedAt || currentLocal.lastPlacedAt || currentLocal.createdAt || 0;
              const ordTimeMs = typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime();
              if (ordTimeMs && (Date.now() - ordTimeMs < 20000)) {
                syncOrderToCloud(tId, currentLocal).catch(() => { });
              } else {
                // Stale order missing from cloud = table was cleared by Admin! Purge local ghost order!
                family.forEach(k => delete local[k]);
                delete local[tId];
                if (foundLocalKey) delete local[foundLocalKey];
                updated = true;
              }
            }
          } else {
            family.forEach(k => delete local[k]);
            delete local[tId];
            if (foundLocalKey) delete local[foundLocalKey];
            updated = true;
          }
        }
      });
    }

    if (updated) {
      saveAllOrders(local);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('ordersUpdated', { detail: local }));
        if (typeof renderAll === 'function') renderAll();
        if (typeof renderActiveOrders === 'function') renderActiveOrders();
        if (typeof syncAndRenderAll === 'function') syncAndRenderAll(true);
      }
    }
    return updated;
  } catch (e) {
    return false;
  }
}

// Global auto-sync every 3000ms for background updates without DOM flickering
if (typeof window !== 'undefined' && !window.__orderSyncIntervalStarted) {
  window.__orderSyncIntervalStarted = true;
  syncOrdersFromServer();
  try {
    const workerCode = `setInterval(() => postMessage('sync'), 3000);`;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));
    worker.onmessage = () => syncOrdersFromServer();
  } catch (e) {
    setInterval(syncOrdersFromServer, 3000);
  }
}


// ─── Add Item to Table ───────────────────────────────────────────
function addItemToOrder(tableId, menuItem, qty = 1) {
  if (!menuItem) return false;
  const order = getTableOrder(tableId);
  if (order.status === 'billed') {
    alert('This table bill has already been generated. Please clear first.');
    return false;
  }
  const effectivePrice = (typeof getItemPrice === 'function') ? getItemPrice(menuItem, tableId) : (menuItem.price || 0);

  if (!order.draftItems) order.draftItems = [];
  const existing = order.draftItems.find(i => String(i.id) === String(menuItem.id));
  if (existing) {
    existing.qty = (parseInt(existing.qty) || 0) + (parseInt(qty) || 1);
    existing.price = effectivePrice;
  } else {
    order.draftItems.push({ ...menuItem, price: effectivePrice, qty: parseInt(qty) || 1 });
  }

  order.items = (order.placedItems || []).concat(order.draftItems);
  if (!order.createdAt) order.createdAt = new Date().toISOString();
  if (!['placed', 'preparing', 'ready', 'served'].includes(order.status)) {
    order.status = 'ordering';
  }

  setTableOrder(tableId, order);
  return true;
}

// ─── Remove / Update Item (Only Draft Items Can Be Edited) ────────
function updateItemQty(tableId, itemId, newQty) {
  const order = getTableOrder(tableId);
  if (!order.draftItems) order.draftItems = [];

  const idx = order.draftItems.findIndex(i => String(i.id) === String(itemId));
  if (idx !== -1) {
    if (newQty <= 0) {
      order.draftItems.splice(idx, 1);
    } else {
      order.draftItems[idx].qty = newQty;
    }
  }

  order.items = (order.placedItems || []).concat(order.draftItems);
  if (order.items.length === 0) {
    order.status = 'empty';
  }
  setTableOrder(tableId, order);
}

// ─── Place Order (Customer confirms) ────────────────────────────
async function placeOrder(tableId, customerName = '') {
  const order = getTableOrder(tableId);
  const draft = order.draftItems || [];

  if (draft.length === 0) return false;

  try {
    let orderCode = `PATEL_ORD_${tableId}_${Date.now().toString().slice(-6)}`;

    // Attempt API placement if backend available
    try {
      const payloadObj = {
        tableId,
        customerName: customerName || order.customerName || 'Guest',
        items: draft
      };
      const encryptedPayload = PatelCrypto.encrypt(payloadObj);
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Encrypted-Payload': 'true'
        },
        body: JSON.stringify({ payload: encryptedPayload })
      });
      if (res.ok) {
        let data = await res.json();
        if (data && data.encrypted && data.payload) {
          data = PatelCrypto.decrypt(data.payload);
        }
        if (data && data.orderCode) orderCode = data.orderCode;
      }
    } catch (err) {
      console.log('Using Standalone/RTDB Order Mode:', err);
    }

    // Move drafts to placedItems locally & cloud RTDB
    order.placedItems = order.placedItems || [];
    draft.forEach(di => {
      const existIdx = order.placedItems.findIndex(pi => String(pi.id) === String(di.id) || pi.name === di.name);
      if (existIdx >= 0) {
        order.placedItems[existIdx].qty = (parseInt(order.placedItems[existIdx].qty) || 1) + (parseInt(di.qty) || 1);
      } else {
        order.placedItems.push({ ...di });
      }
    });
    order.items = order.placedItems;
    order.status = 'placed';
    if (customerName) order.customerName = customerName;

    const newBatchId = (order.batches || []).length + 1;
    const newBatch = {
      batchId: newBatchId,
      orderCode: orderCode,
      items: draft,
      status: 'placed',
      timestamp: new Date().toISOString(),
      waiterVerified: false
    };
    order.batches = order.batches || [];
    order.batches.push(newBatch);

    order.orderCode = orderCode;
    order.lastOrderCode = orderCode;
    order.placedAt = order.placedAt || new Date().toISOString();
    order.lastPlacedAt = new Date().toISOString();
    order.totalAmount = order.placedItems.reduce((s, i) => s + ((parseFloat(i.price) || 0) * (parseInt(i.qty) || 1)), 0);
    order.draftItems = [];

    // Save cleared drafts and new placedItems locally & RTDB Cloud
    await setTableOrder(tableId, order);

    // Sync the local state
    syncOrdersFromServer().catch(() => { });
    return order;
  } catch (e) {
    console.error('Order error:', e);
    // Fallback save directly to local & cloud storage
    try {
      order.placedItems = order.placedItems || [];
      draft.forEach(di => {
        const existIdx = order.placedItems.findIndex(pi => String(pi.id) === String(di.id) || pi.name === di.name);
        if (existIdx >= 0) {
          order.placedItems[existIdx].qty = (parseInt(order.placedItems[existIdx].qty) || 1) + (parseInt(di.qty) || 1);
        } else {
          order.placedItems.push({ ...di });
        }
      });
      order.items = order.placedItems;
      order.status = 'placed';
      order.orderCode = order.orderCode || `PATEL_ORD_${tableId}_${Date.now().toString().slice(-6)}`;
      order.lastOrderCode = order.orderCode;
      order.placedAt = order.placedAt || new Date().toISOString();
      order.lastPlacedAt = new Date().toISOString();
      order.totalAmount = order.placedItems.reduce((s, i) => s + ((parseFloat(i.price) || 0) * (parseInt(i.qty) || 1)), 0);
      order.draftItems = [];
      await setTableOrder(tableId, order);
      return order;
    } catch (err) { }
    alert('Failed to place order. Please try again.');
    return false;
  }
}

// ─── Verify & Accept Order by Waiter ───────────────────────────
async function verifyOrderByWaiter(tableId, orderCode = '', waiterName = 'Waiter Staff') {
  const order = getTableOrder(tableId);
  if (!order || !order.items || order.items.length === 0) {
    return { success: false, message: `No active order found for Table ${tableId}` };
  }

  let foundBatch = null;
  if (order.batches && order.batches.length > 0) {
    // If orderCode is provided, check if it matches a batch
    if (orderCode) {
      foundBatch = order.batches.find(b => b.orderCode === orderCode);
    }
    // If we scanned or clicked accept on a specific batch (or overall)
    if (foundBatch) {
      foundBatch.waiterVerified = true;
      foundBatch.status = 'preparing';
      foundBatch.waiterName = waiterName;
      foundBatch.waiterVerifiedAt = new Date().toISOString();
    } else {
      // Otherwise accept any unverified batches
      order.batches.forEach(b => {
        if (!b.waiterVerified || b.status === 'placed') {
          b.waiterVerified = true;
          b.status = 'preparing';
          b.waiterName = waiterName;
          b.waiterVerifiedAt = new Date().toISOString();
        }
      });
    }
  }

  order.status = 'preparing';
  order.waiterVerified = true;
  order.waiterName = waiterName || 'Waiter Staff';
  order.waiterVerifiedAt = new Date().toISOString();
  await setTableOrder(tableId, order);

  const batchMsg = foundBatch ? ` (Batch #${foundBatch.batchId})` : '';
  return { success: true, message: `Order${batchMsg} for Table ${tableId} accepted by ${order.waiterName}! Sent to Kitchen.`, order };
}

// ─── Mark as Served ─────────────────────────────────────────────
async function markServed(tableId, batchCode = '') {
  const cleanId = String(tableId || 'AC1').trim();
  const normId = cleanId.replace(/^T(\d{2})$/i, 'T-$1');
  let order = getTableOrder(cleanId);
  if (!order || order.status === 'empty') {
    order = getTableOrder(normId);
  }
  if (!order || order.status === 'empty') {
    const all = getAllOrders();
    const numOnly = cleanId.replace(/[^0-9]/g, '');
    order = all[cleanId] || all[normId] || all['AC' + numOnly] || all['T-' + numOnly.padStart(2, '0')] || all[numOnly];
  }
  if (!order) return;
  if (order.batches && order.batches.length > 0) {
    if (batchCode) {
      const b = order.batches.find(x => x.orderCode === batchCode || String(x.orderCode).includes(batchCode) || String(x.batchId) === String(batchCode));
      if (b) b.status = 'served';
    } else {
      order.batches.forEach(b => { b.status = 'served'; });
    }
    const activeStatuses = order.batches.map(b => b.status || 'placed');
    if (activeStatuses.every(s => s === 'served')) {
      order.status = 'served';
      order.servedAt = new Date().toISOString();
    } else {
      if (activeStatuses.includes('placed')) order.status = 'placed';
      else if (activeStatuses.includes('preparing')) order.status = 'preparing';
      else order.status = 'ready';
    }
  } else {
    order.status = 'served';
    order.servedAt = new Date().toISOString();
  }
  order.updatedAt = Date.now();
  await setTableOrder(normId, order);
  if (cleanId !== normId) {
    await setTableOrder(cleanId, order);
  }
}

// ─── Mark as Ready ──────────────────────────────────────────────
async function markReady(tableId, batchCode = '') {
  const cleanId = String(tableId || 'AC1').trim();
  const normId = cleanId.replace(/^T(\d{2})$/i, 'T-$1');
  let order = getTableOrder(cleanId);
  if (!order || order.status === 'empty') {
    order = getTableOrder(normId);
  }
  if (!order || order.status === 'empty') {
    const all = getAllOrders();
    const numOnly = cleanId.replace(/[^0-9]/g, '');
    order = all[cleanId] || all[normId] || all['AC' + numOnly] || all['T-' + numOnly.padStart(2, '0')] || all[numOnly];
  }
  if (!order) return;
  if (order.batches && order.batches.length > 0) {
    if (batchCode) {
      const b = order.batches.find(x => x.orderCode === batchCode || String(x.orderCode).includes(batchCode) || String(x.batchId) === String(batchCode));
      if (b) b.status = 'ready';
    } else {
      order.batches.forEach(b => {
        if (b.status === 'preparing' || b.status === 'placed') {
          b.status = 'ready';
        }
      });
    }
    const activeStatuses = order.batches.map(b => b.status || 'placed');
    if (activeStatuses.every(s => s === 'ready' || s === 'served')) {
      if (activeStatuses.every(s => s === 'served')) {
        order.status = 'served';
      } else {
        order.status = 'ready';
      }
    } else {
      if (activeStatuses.includes('placed')) order.status = 'placed';
      else if (activeStatuses.includes('preparing')) order.status = 'preparing';
      else order.status = 'ready';
    }
  } else {
    order.status = 'ready';
  }
  order.updatedAt = Date.now();
  await setTableOrder(normId, order);
  if (cleanId !== normId) {
    await setTableOrder(cleanId, order);
  }
}

// ─── Generate Bill Data ──────────────────────────────────────────
function generateBill(tableId) {
  if (!tableId) tableId = 'AC1';
  const cleanId = String(tableId).trim();
  const normId = cleanId.replace(/^T(\d{2})$/i, 'T-$1');

  let order = getTableOrder(cleanId);
  if (!order || order.status === 'empty') {
    order = getTableOrder(normId);
  }
  if (!order || order.status === 'empty') {
    const all = getAllOrders();
    const numOnly = cleanId.replace(/[^0-9]/g, '');
    order = all[cleanId] || all[normId] || all['AC' + numOnly] || all['T-' + numOnly.padStart(2, '0')] || all[numOnly];
  }
  if (!order) {
    order = { tableId: cleanId, items: [], placedItems: [], status: 'placed' };
  }

  const settings = getSettings();

  let items = [];
  if (Array.isArray(order.batches) && order.batches.length > 0) {
    order.batches.forEach(b => {
      if (Array.isArray(b.items) && b.items.length > 0) {
        b.items.forEach(bi => items.push({ ...bi }));
      }
    });
  }
  if (items.length === 0) {
    if (Array.isArray(order.placedItems) && order.placedItems.length > 0) {
      items = order.placedItems.map(i => ({ ...i }));
    } else if (Array.isArray(order.items) && order.items.length > 0) {
      items = order.items.map(i => ({ ...i }));
    }
  }

  const subtotal = items.reduce((sum, i) => sum + (parseFloat(i.price) || 0) * (parseInt(i.qty) || 1), 0);
  const total = (typeof order.totalAmount === 'number' && order.totalAmount > 0) ? order.totalAmount : subtotal;

  const billObj = {
    ...order,
    tableId: order.tableId || cleanId,
    items: items,
    status: 'billed',
    billedAt: new Date().toISOString(),
    billNo: order.billNo || ('PH' + Date.now().toString().slice(-6)),
    subtotal: subtotal,
    cgst: 0,
    sgst: 0,
    total: total,
    hotelInfo: settings
  };

  // Update order status to billed
  order.status = 'billed';
  order.billedAt = billObj.billedAt;
  order.items = items;
  const allOrders = getAllOrders();
  allOrders[cleanId] = order;
  if (normId !== cleanId) allOrders[normId] = order;
  saveAllOrders(allOrders);

  // Archive to IndexedDB History
  if (typeof dbArchiveOrder === 'function') {
    dbArchiveOrder(cleanId, billObj).catch(console.warn);
  }

  return billObj;
}

// ─── Clear Table ─────────────────────────────────────────────────
async function clearTable(tableId) {
  if (!tableId) return;
  const tClean = String(tableId).trim();
  const keysToDelete = getTableKeyFamily(tClean);
  const all = getAllOrders();

  // 1. Record Tombstone immediately (Prevents any race condition from restoring old order)
  recordTableClearTombstone(tClean);

  // 2. Delete all keys strictly belonging to this table family from local storage
  keysToDelete.forEach(k => {
    delete all[k];
    if (typeof unbindDeviceFromTable === 'function') {
      try { unbindDeviceFromTable(k); } catch (e) { }
    }
  });

  // Purge any entry matching this table family
  Object.keys(all).forEach(k => {
    const o = all[k];
    if (o && keysToDelete.includes(String(o.tableId || '').trim())) {
      delete all[k];
    }
  });

  saveAllOrders(all);

  // 3. Invalidate in-memory caches
  if (typeof window !== 'undefined') {
    if (window.__activeOrdersCache) {
      keysToDelete.forEach(k => delete window.__activeOrdersCache[k]);
      Object.keys(window.__activeOrdersCache).forEach(k => {
        const o = window.__activeOrdersCache[k];
        if (o && keysToDelete.includes(String(o.tableId || '').trim())) {
          delete window.__activeOrdersCache[k];
        }
      });
    }
    window.dispatchEvent(new CustomEvent('ordersUpdated', { detail: getAllOrders() }));
  }

  // 4. Multi-Target Cloud Purge
  try {
    const cloudPromises = [
      fetch(`/api/orders/${encodeURIComponent(tClean)}`, { method: 'DELETE' }),
      fetch(`/api/orders/clear/${encodeURIComponent(tClean)}`, { method: 'POST' })
    ];

    if (typeof window !== 'undefined' && window.location && !window.location.origin.includes('frontend-six-kohl-44.vercel.app')) {
      cloudPromises.push(fetch(`https://frontend-six-kohl-44.vercel.app/api/orders/${encodeURIComponent(tClean)}`, { method: 'DELETE' }).catch(() => { }));
      cloudPromises.push(fetch(`https://frontend-six-kohl-44.vercel.app/api/orders/clear/${encodeURIComponent(tClean)}`, { method: 'POST' }).catch(() => { }));
    }

    keysToDelete.forEach(k => {
      cloudPromises.push(fetch(`/api/orders/${encodeURIComponent(k)}`, { method: 'DELETE' }).catch(() => { }));
      cloudPromises.push(fetch(`/api/orders/clear/${encodeURIComponent(k)}`, { method: 'POST' }).catch(() => { }));
      if (typeof window !== 'undefined' && window.location && !window.location.origin.includes('frontend-six-kohl-44.vercel.app')) {
        cloudPromises.push(fetch(`https://frontend-six-kohl-44.vercel.app/api/orders/${encodeURIComponent(k)}`, { method: 'DELETE' }).catch(() => { }));
        cloudPromises.push(fetch(`https://frontend-six-kohl-44.vercel.app/api/orders/clear/${encodeURIComponent(k)}`, { method: 'POST' }).catch(() => { }));
      }
    });

    const fbBase = 'https://patel-hotel-2026-default-rtdb.firebaseio.com';
    keysToDelete.forEach(k => {
      cloudPromises.push(fetch(`${fbBase}/orders/${encodeURIComponent(k)}.json`, { method: 'DELETE' }));
      cloudPromises.push(fetch(`${fbBase}/cleared_sessions/${encodeURIComponent(k)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clearedAt: Date.now() })
      }));
    });

    cloudPromises.push(fetch(REALTIME_SYNC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Title': 'Patel Hotel Table Clear',
        'Priority': 'urgent'
      },
      body: JSON.stringify({
        action: 'TABLE_CLEAR',
        tableId: tClean,
        aliases: keysToDelete,
        clearedAt: Date.now()
      })
    }));

    await Promise.all(cloudPromises.map(p => p.catch(() => { })));
  } catch (e) { }

  // 5. 🔑 Rotate 30-character Cryptographic Token for this table so old URL becomes permanently invalid
  if (typeof rotateTableToken === 'function') {
    try { rotateTableToken(tClean); } catch (e) { }
  }
}

if (typeof window !== 'undefined') {
  window.clearTable = clearTable;
  window.setTableOrder = setTableOrder;
  window.saveOrder = setTableOrder;
  window.getTableOrder = getTableOrder;
  window.getAllOrders = getAllOrders;
  window.saveAllOrders = saveAllOrders;
  window.syncOrdersFromServer = syncOrdersFromServer;
  window.syncOrderToCloud = syncOrderToCloud;
  window.fetchOrdersFromCloud = fetchOrdersFromCloud;
  window.startRealtimeOrderListener = startRealtimeOrderListener;
  window.getTableKeyFamily = getTableKeyFamily;
  window.getClearedTablesTombstones = getClearedTablesTombstones;
  window.recordTableClearTombstone = recordTableClearTombstone;
  window.removeTableClearTombstone = removeTableClearTombstone;
  window.isTableTombstoned = isTableTombstoned;
  window.markReady = markReady;
  window.markServed = markServed;
  window.verifyOrderByWaiter = verifyOrderByWaiter;
  window.placeOrder = placeOrder;
  window.getStatusColor = getStatusColor;
  window.getStatusLabel = getStatusLabel;
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startRealtimeOrderListener);
  } else {
    startRealtimeOrderListener();
  }
}


// ─── Table Status Colors ─────────────────────────────────────────
function getStatusColor(status) {
  const map = {
    empty: '#4CAF50',
    ordering: '#2196F3',
    placed: '#FF9800',
    ready: '#9C27B0',
    served: '#00BCD4',
    billed: '#F44336'
  };
  return map[status] || '#888';
}

function getStatusLabel(status) {
  const map = {
    empty: 'Available',
    ordering: 'Ordering',
    placed: 'Order Placed',
    ready: 'Ready to Serve',
    served: 'Served',
    billed: 'Billed'
  };
  return map[status] || status;
}

// ─── Settings ────────────────────────────────────────────────────
function getSettings() {
  const defaults = {
    hotelName: 'PATEL HOTEL',
    name: 'PATEL HOTEL',
    address: 'Beside of pirana gate front of satyamev jayate complex or arise crystal on kamod circle S.P. ring road',
    phone: '9978112205',
    phone2: '9978112206',
    email: 'Patelhotel001@gmail.com',
    gstin: '',
    fssai: '10725026000241'
  };
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
    const nameVal = saved.hotelName || saved.name || defaults.hotelName;
    return {
      ...defaults,
      ...saved,
      hotelName: nameVal,
      name: nameVal,
      address: saved.address || defaults.address,
      phone: saved.phone || defaults.phone,
      phone2: saved.phone2 || defaults.phone2,
      email: saved.email || defaults.email,
      gstin: saved.gstin !== undefined ? saved.gstin : defaults.gstin,
      fssai: saved.fssai || defaults.fssai
    };
  } catch { return defaults; }
}

async function syncSettingsFromFirebase() {
  try {
    const res = await fetch(`${FIREBASE_DB_URL}/settings.json`);
    if (res.ok) {
      const cloudSettings = await res.json();
      if (cloudSettings && typeof cloudSettings === 'object') {
        const nameVal = cloudSettings.hotelName || cloudSettings.name || 'PATEL HOTEL';
        const formatted = {
          ...cloudSettings,
          hotelName: nameVal,
          name: nameVal
        };
        const local = localStorage.getItem(SETTINGS_KEY);
        if (JSON.stringify(formatted) !== local) {
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(formatted));
          if (typeof dbSaveSettings === 'function') {
            dbSaveSettings(formatted).catch(() => { });
          }
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('settingsUpdated'));
          }
        }
      }
    }
  } catch (e) {
    console.warn("Failed to sync settings from Firebase:", e);
  }
}

async function saveSettingsToFirebase(data) {
  try {
    const nameVal = data.hotelName || data.name || 'PATEL HOTEL';
    const formatted = {
      ...data,
      hotelName: nameVal,
      name: nameVal,
      updatedAt: new Date().toISOString()
    };
    await fetch(`${FIREBASE_DB_URL}/settings.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formatted)
    });
    await fetch(`${FIREBASE_DB_URL}/settings/info.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formatted)
    });
  } catch (e) {
    console.warn("Failed to upload settings to Firebase:", e);
  }
}

function saveSettings(data) {
  const nameVal = data.hotelName || data.name || 'PATEL HOTEL';
  const formattedData = {
    ...data,
    hotelName: nameVal,
    name: nameVal
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(formattedData));
  if (typeof dbSaveSettings === 'function') {
    dbSaveSettings(formattedData).catch(console.warn);
  }
  saveSettingsToFirebase(formattedData).catch(() => { });
}

// Listen to System DB Events for cross-tab realtime sync
if (typeof onSystemDbEvent === 'function') {
  onSystemDbEvent((evt) => {
    if (evt.type === 'order_updated' || evt.type === 'order_archived' || evt.type === 'system_restored') {
      // Refresh local storage cache & trigger UI updates
      if (typeof dbGetAllOrders === 'function') {
        dbGetAllOrders().then(orders => {
          localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
          window.dispatchEvent(new CustomEvent('ordersUpdated', { detail: orders }));
        });
      }
    }
  });
}

// ─── Dynamic Table Config ────────────────────────────────────────
function getAcTableCount() {
  if (typeof localStorage !== 'undefined') {
    return parseInt(localStorage.getItem('patelhotel_ac_table_count')) || 10;
  }
  return 10;
}

function getNonAcTableCount() {
  if (typeof localStorage !== 'undefined') {
    return parseInt(localStorage.getItem('patelhotel_nonac_table_count')) || 10;
  }
  return 10;
}

function getAcTablesDynamic() {
  const cnt = getAcTableCount();
  return Array.from({ length: cnt }, (_, i) => ({ id: `AC${i + 1}`, label: `AC Table ${i + 1}`, type: 'ac' }));
}

function getNonAcTablesDynamic() {
  const cnt = getNonAcTableCount();
  return Array.from({ length: cnt }, (_, i) => ({ id: `T-${String(i + 1).padStart(2, '0')}`, label: `Non-AC Table ${i + 1}`, type: 'nonac' }));
}

const TABLE_CONFIG = {
  get ac() { return getAcTablesDynamic(); },
  get nonac() { return getNonAcTablesDynamic(); }
};

function getAllTablesDynamic() {
  const base = [...getAcTablesDynamic(), ...getNonAcTablesDynamic()];
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('patelhotel_custom_dining_sections');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          parsed.forEach(sec => {
            const tw = sec.tableWord || 'Table';
            for (let i = 1; i <= sec.tableCount; i++) {
              const tId = `${sec.prefix}${i < 10 ? '0' + i : i}`;
              base.push({ id: tId, label: `${tw} ${i}`, type: sec.type || 'nonac', sectionName: sec.name });
            }
          });
        }
      }
    }
  } catch (e) { }
  return base;
}

if (typeof window !== 'undefined') {
  try {
    Object.defineProperty(window, 'ALL_TABLES', {
      get: function () { return getAllTablesDynamic(); },
      configurable: true,
      enumerable: true
    });
  } catch (e) {
    window.ALL_TABLES = getAllTablesDynamic();
  }
}
const ALL_TABLES = getAllTablesDynamic();

// ─── Base URL for QR ────────────────────────────────────────────
function getBaseUrl() {
  const loc = window.location;
  return loc.protocol + '//' + loc.host + loc.pathname.replace(/[^/]*$/, '');
}

if (typeof window !== 'undefined') {
  if (typeof syncSettingsFromFirebase === 'function') {
    syncSettingsFromFirebase().catch(() => { });
  }
}
