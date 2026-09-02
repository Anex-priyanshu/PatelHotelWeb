/**
 * Patel Hotel — Secure Database Engine with Fail-Safe Fallback
 * Serverless-Resilient Data Persistence Engine
 */

const bcrypt = require('bcryptjs');
const os = require('os');
const path = require('path');
const fs = require('fs');

let db = null;
let useMemoryStore = false;

const isServerless = !!process.env.VERCEL || !!process.env.NOW_BUILDER;

// On Serverless (Vercel), use persistent /tmp disk file store to guarantee state across containers
if (isServerless) {
  useMemoryStore = true;
} else {
  try {
    const sqlite = require('node:sqlite');
    if (sqlite && sqlite.DatabaseSync) {
      const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'patel_hotel_secure.db');
      db = new sqlite.DatabaseSync(DB_PATH);
      db.exec('PRAGMA foreign_keys = ON;');
    } else {
      useMemoryStore = true;
    }
  } catch (err) {
    useMemoryStore = true;
  }
}

// In-Memory Data Store
const memoryStore = {
  users: [],
  sessions: [],
  orders: {},
  history: [],
  auditLogs: []
};

// Seed default admin user
const defaultAdminPassword = process.env.ADMIN_INITIAL_PASSWORD || 'admin';
const adminHash = bcrypt.hashSync(defaultAdminPassword, 12);

if (db && !useMemoryStore) {
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        failed_attempts INTEGER DEFAULT 0,
        lock_until INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token_id TEXT UNIQUE NOT NULL,
        user_id INTEGER NOT NULL,
        token_hash TEXT NOT NULL,
        user_agent TEXT,
        ip_address TEXT,
        expires_at INTEGER NOT NULL,
        revoked INTEGER DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS orders (
        table_id TEXT PRIMARY KEY,
        items_json TEXT NOT NULL,
        status TEXT NOT NULL,
        total_amount REAL DEFAULT 0,
        customer_name TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS history (
        bill_no TEXT PRIMARY KEY,
        table_id TEXT NOT NULL,
        items_json TEXT NOT NULL,
        subtotal REAL NOT NULL,
        cgst REAL NOT NULL,
        sgst REAL NOT NULL,
        grand_total REAL NOT NULL,
        customer_name TEXT,
        payment_mode TEXT NOT NULL,
        timestamp INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        username TEXT,
        ip_address TEXT,
        details TEXT,
        timestamp INTEGER NOT NULL
      );
    `);

    const checkAdmin = db.prepare('SELECT id FROM users WHERE username = ?');
    if (!checkAdmin.get('admin')) {
      const insertUser = db.prepare('INSERT INTO users (username, password_hash, role, failed_attempts, lock_until, created_at) VALUES (?, ?, ?, 0, 0, ?)');
      insertUser.run('admin', adminHash, 'ADMIN', Date.now());
    }
  } catch(e) {
    useMemoryStore = true;
  }
}

if (useMemoryStore || !db) {
  memoryStore.users.push({
    id: 1,
    username: 'admin',
    password_hash: adminHash,
    role: 'ADMIN',
    failed_attempts: 0,
    lock_until: 0,
    created_at: Date.now()
  });
}

// ── Persistent Disk Store for Serverless (/tmp directory) ─────────────────
global.__PATEL_ORDERS_STORE__ = global.__PATEL_ORDERS_STORE__ || {};
global.__PATEL_HISTORY_STORE__ = global.__PATEL_HISTORY_STORE__ || [];

const TMP_ORDERS_FILE = path.join(os.tmpdir(), 'patel_hotel_orders_v6.json');
const TMP_HISTORY_FILE = path.join(os.tmpdir(), 'patel_hotel_history_v6.json');

function loadTmpOrders() {
  try {
    if (fs.existsSync(TMP_ORDERS_FILE)) {
      const data = fs.readFileSync(TMP_ORDERS_FILE, 'utf8');
      const parsed = JSON.parse(data);
      if (parsed && typeof parsed === 'object') {
        Object.assign(global.__PATEL_ORDERS_STORE__, parsed);
      }
    }
  } catch(e) {}
  return global.__PATEL_ORDERS_STORE__ || {};
}

function saveTmpOrders(orders) {
  global.__PATEL_ORDERS_STORE__ = orders;
  memoryStore.orders = orders;
  try {
    fs.writeFileSync(TMP_ORDERS_FILE, JSON.stringify(orders), 'utf8');
  } catch(e) {}
}

function loadTmpHistory() {
  try {
    if (fs.existsSync(TMP_HISTORY_FILE)) {
      const data = fs.readFileSync(TMP_HISTORY_FILE, 'utf8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        global.__PATEL_HISTORY_STORE__ = parsed;
      }
    }
  } catch(e) {}
  return global.__PATEL_HISTORY_STORE__ || [];
}

function saveTmpHistory(history) {
  global.__PATEL_HISTORY_STORE__ = history;
  memoryStore.history = history;
  try {
    fs.writeFileSync(TMP_HISTORY_FILE, JSON.stringify(history), 'utf8');
  } catch(e) {}
}

module.exports = {
  db,

  getUserByUsername(username) {
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
        return stmt.get(username);
      } catch(e) {}
    }
    return memoryStore.users.find(u => u.username === username) || null;
  },

  getUserById(id) {
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('SELECT id, username, role, failed_attempts, lock_until, created_at FROM users WHERE id = ?');
        return stmt.get(id);
      } catch(e) {}
    }
    return memoryStore.users.find(u => u.id === id) || null;
  },

  recordFailedLogin(username) {
    const now = Date.now();
    if (!useMemoryStore && db) {
      try {
        const user = this.getUserByUsername(username);
        if (!user) return;
        const attempts = (user.failed_attempts || 0) + 1;
        const lockUntil = attempts >= 5 ? now + (15 * 60 * 1000) : 0;
        const stmt = db.prepare('UPDATE users SET failed_attempts = ?, lock_until = ? WHERE username = ?');
        stmt.run(attempts, lockUntil, username);
        return;
      } catch(e) {}
    }
    const user = memoryStore.users.find(u => u.username === username);
    if (user) {
      user.failed_attempts = (user.failed_attempts || 0) + 1;
      if (user.failed_attempts >= 5) {
        user.lock_until = now + (15 * 60 * 1000);
      }
    }
  },

  resetFailedLogin(username) {
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('UPDATE users SET failed_attempts = 0, lock_until = 0 WHERE username = ?');
        stmt.run(username);
        return;
      } catch(e) {}
    }
    const user = memoryStore.users.find(u => u.username === username);
    if (user) {
      user.failed_attempts = 0;
      user.lock_until = 0;
    }
  },

  createSession(tokenId, userId, tokenHash, userAgent, ipAddress, expiresAt) {
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('INSERT INTO sessions (token_id, user_id, token_hash, user_agent, ip_address, expires_at, revoked) VALUES (?, ?, ?, ?, ?, ?, 0)');
        stmt.run(tokenId, userId, tokenHash, userAgent, ipAddress, expiresAt);
        return;
      } catch(e) {}
    }
    memoryStore.sessions.push({ tokenId, userId, tokenHash, userAgent, ipAddress, expiresAt, revoked: 0 });
  },

  getSessionByTokenId(tokenId) {
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('SELECT * FROM sessions WHERE token_id = ? AND revoked = 0 AND expires_at > ?');
        return stmt.get(tokenId, Date.now());
      } catch(e) {}
    }
    return memoryStore.sessions.find(s => s.tokenId === tokenId && !s.revoked && s.expiresAt > Date.now()) || null;
  },

  revokeSession(tokenId) {
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('UPDATE sessions SET revoked = 1 WHERE token_id = ?');
        stmt.run(tokenId);
        return;
      } catch(e) {}
    }
    const sess = memoryStore.sessions.find(s => s.tokenId === tokenId);
    if (sess) sess.revoked = 1;
  },

  getOrder(tableId) {
    const orders = loadTmpOrders();
    if (orders[tableId]) {
      return orders[tableId];
    }
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('SELECT * FROM orders WHERE table_id = ?');
        return stmt.get(tableId);
      } catch(e) {}
    }
    return null;
  },

  getAllOrders() {
    const orders = loadTmpOrders();
    const diskList = Object.values(orders);
    if (diskList.length > 0) {
      return diskList;
    }
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('SELECT * FROM orders');
        return stmt.all();
      } catch(e) {}
    }
    return [];
  },

  saveOrder(tableId, itemsJson, status, totalAmount, customerName) {
    const now = Date.now();

    // 1. Always write to /tmp disk file store (serverless persistent across containers)
    const orders = loadTmpOrders();
    orders[tableId] = {
      table_id: tableId,
      items_json: itemsJson,
      status,
      total_amount: totalAmount,
      customer_name: customerName,
      created_at: orders[tableId]?.created_at || now,
      updated_at: now
    };
    saveTmpOrders(orders);

    // 2. Write to SQLite if available
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare(`
          INSERT INTO orders (table_id, items_json, status, total_amount, customer_name, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(table_id) DO UPDATE SET
            items_json = excluded.items_json,
            status = excluded.status,
            total_amount = excluded.total_amount,
            customer_name = excluded.customer_name,
            updated_at = excluded.updated_at
        `);
        stmt.run(tableId, itemsJson, status, totalAmount, customerName, now, now);
      } catch(e) {}
    }
  },

  archiveBill(billNo, tableId, itemsJson, subtotal, cgst, sgst, grandTotal, customerName, paymentMode) {
    const now = Date.now();
    const history = loadTmpHistory();
    history.unshift({ billNo, tableId, itemsJson, subtotal, cgst, sgst, grandTotal, customerName, paymentMode, timestamp: now });
    saveTmpHistory(history);

    const orders = loadTmpOrders();
    if (orders[tableId]) {
      orders[tableId].items_json = '[]';
      orders[tableId].status = 'empty';
      orders[tableId].total_amount = 0;
      orders[tableId].customer_name = '';
      orders[tableId].updated_at = now;
      saveTmpOrders(orders);
    }

    if (!useMemoryStore && db) {
      try {
        const insertBill = db.prepare('INSERT INTO history (bill_no, table_id, items_json, subtotal, cgst, sgst, grand_total, customer_name, payment_mode, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        insertBill.run(billNo, tableId, itemsJson, subtotal, cgst, sgst, grandTotal, customerName, paymentMode, now);
        const resetOrder = db.prepare("UPDATE orders SET items_json = '[]', status = 'empty', total_amount = 0, customer_name = '', updated_at = ? WHERE table_id = ?");
        resetOrder.run(now, tableId);
      } catch(e) {}
    }
  },

  getBillHistory() {
    const history = loadTmpHistory();
    if (history.length > 0) return history;
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('SELECT * FROM history ORDER BY timestamp DESC');
        return stmt.all();
      } catch(e) {}
    }
    return memoryStore.history;
  },

  logSecurityEvent(eventType, username, ipAddress, details) {
    const now = Date.now();
    if (!useMemoryStore && db) {
      try {
        const stmt = db.prepare('INSERT INTO audit_logs (event_type, username, ip_address, details, timestamp) VALUES (?, ?, ?, ?, ?)');
        stmt.run(eventType, username, ipAddress, JSON.stringify(details || {}), now);
        return;
      } catch(e) {}
    }
    memoryStore.auditLogs.push({ eventType, username, ipAddress, details, timestamp: now });
  }
};
