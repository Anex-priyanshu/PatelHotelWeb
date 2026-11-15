const express = require('express');
const cors = require('cors');

const app = express();
app.disable('x-powered-by');

// Anti-Fingerprinting Middleware (Mask Server Technology Stack)
app.use((req, res, next) => {
  res.removeHeader('X-Powered-By');
  res.setHeader('X-Powered-By', 'Patel-Hotel-Secure-Gateway/2.0');
  res.setHeader('Server', 'Protected-Core');
  next();
});

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json());

// ─── PAYLOAD ENCRYPTION & SECURITY ENGINE ─────────────────────────
const ENCRYPTION_KEY = process.env.PAYLOAD_ENCRYPTION_KEY || 'PatelHotel#Secure2026!Key$998877';

function encryptPayload(data) {
  try {
    const jsonStr = JSON.stringify(data);
    let cipher = '';
    for (let i = 0; i < jsonStr.length; i++) {
      const charCode = jsonStr.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length);
      cipher += String.fromCharCode(charCode);
    }
    return Buffer.from(cipher, 'binary').toString('base64');
  } catch (e) {
    return data;
  }
}

function decryptPayload(encryptedBase64) {
  try {
    const cipher = Buffer.from(encryptedBase64, 'base64').toString('binary');
    let jsonStr = '';
    for (let i = 0; i < cipher.length; i++) {
      const charCode = cipher.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length);
      jsonStr += String.fromCharCode(charCode);
    }
    return JSON.parse(jsonStr);
  } catch (e) {
    return null;
  }
}

app.use((req, res, next) => {
  if (req.body && typeof req.body.payload === 'string') {
    const decrypted = decryptPayload(req.body.payload);
    if (decrypted) {
      req.isPayloadEncrypted = true;
      req.body = decrypted;
    }
  }

  const originalJson = res.json.bind(res);
  res.json = function(data) {
    if (req.isPayloadEncrypted || req.headers['x-encrypted-payload'] === 'true') {
      const encrypted = encryptPayload(data);
      return originalJson({ encrypted: true, payload: encrypted });
    }
    return originalJson(data);
  };

  next();
});

// Helper: Input HTML Sanitization
function sanitizeText(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/<[^>]*>/g, '').trim();
}

// Anti-Enumeration Rate Limiter Middleware
const requestTracker = new Map();
function antiEnumerationRateLimiter(maxRequests = 40, windowMs = 60000) {
  return (req, res, next) => {
    const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    const now = Date.now();
    const history = (requestTracker.get(ip) || []).filter(t => (now - t) < windowMs);
    
    if (history.length >= maxRequests) {
      return res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded! Rapid table scanning has been blocked.'
      });
    }
    
    history.push(now);
    requestTracker.set(ip, history);
    next();
  };
}

app.use('/api/', antiEnumerationRateLimiter(50, 60000));

// ─── API: Live System Health Check Endpoint ────────────────────────
app.all('/api/health', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.status(200).json({ status: 'ok', online: true, timestamp: Date.now() });
});

// ─── API: Client IP & Device Detection Endpoint ────────────────────
app.get('/api/client-info', (req, res) => {
  const rawIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip || '127.0.0.1';
  const cleanIp = String(rawIp).split(',')[0].trim().replace('::ffff:', '');
  const userAgent = req.headers['user-agent'] || 'Unknown Device';
  
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({
    ip: cleanIp,
    userAgent: userAgent,
    timestamp: Date.now()
  });
});

const REALTIME_SYNC_TOPIC = 'patel_hotel_realtime_orders_v3_secure';
const REALTIME_SYNC_URL = 'https://ntfy.sh/' + REALTIME_SYNC_TOPIC;
const CLOUD_SYNC_PRIMARY = 'https://api.restful-api.dev/objects/ff808181a058d43f01a061343bf41ae4';
const CLOUD_SYNC_BACKUP = 'https://api.restful-api.dev/objects/ff808181a058d43f01a061346b1e1ae5';
const VERCEL_LIVE_API = 'https://frontend-six-kohl-44.vercel.app/api/orders';

// Bulletproof Fetch with strict Timeout Protection (Prevents serverless hang & 504)
function fetchWithTimeout(url, options = {}, timeoutMs = 2500) {
  let timer;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const signal = controller ? controller.signal : undefined;
  if (controller) {
    timer = setTimeout(() => {
      try { controller.abort(); } catch (_) {}
    }, timeoutMs);
  }
  return fetch(url, { ...options, signal }).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

// Global In-Memory & Realtime Cloud Store Engine
let memoryOrders = {};
let memoryStaff = {};
let memoryLastSync = 0;
let serverClearedTables = {};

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
  } else if (isNonAc && num !== null) {
    keys.add(`T-${numPadded}`);
    keys.add(`T${numPadded}`);
    keys.add(`T-${numStr}`);
    keys.add(`T${numStr}`);
    keys.add(`t-${numPadded}`);
    keys.add(`t${numPadded}`);
    keys.add(`t-${numStr}`);
    keys.add(`t${numStr}`);
  } else if (num !== null) {
    keys.add(numStr);
    keys.add(numPadded);
  }

  return Array.from(keys);
}

async function broadcastCloudEvent(eventObj) {
  try {
    await fetchWithTimeout(REALTIME_SYNC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Title': 'Patel Hotel Realtime Sync',
        'Priority': 'urgent'
      },
      body: JSON.stringify(eventObj)
    }, 2500);
  } catch (_) {}
}

async function fetchCloudOrders() {
  // If memory orders is already populated and fresh (< 1.5s old), return immediately
  if (Object.keys(memoryOrders).length > 0 && (Date.now() - memoryLastSync < 1500)) {
    return memoryOrders;
  }

  // 1. Try reading from local disk cache if available
  try {
    const localCachePath = path.join(__dirname, '..', 'data', 'orders_cache.json');
    if (fs.existsSync(localCachePath)) {
      const fileData = fs.readFileSync(localCachePath, 'utf8');
      const parsedFile = JSON.parse(fileData);
      if (parsedFile && typeof parsedFile === 'object') {
        memoryOrders = { ...memoryOrders, ...parsedFile };
      }
    }
  } catch (_) {}

  // 2. If running locally on PC Desktop software (not inside Vercel serverless), sync from live Vercel Cloud endpoint
  if (!process.env.VERCEL) {
    try {
      const vRes = await fetchWithTimeout(VERCEL_LIVE_API + '?_t=' + Date.now(), {}, 2500);
      if (vRes.ok) {
        const vOrders = await vRes.json();
        if (vOrders && typeof vOrders === 'object' && Object.keys(vOrders).length > 0) {
          Object.keys(vOrders).forEach(k => {
            const normKey = k.replace(/^T(\d{2})$/i, 'T-$1');
            const ord = vOrders[k];
            if (ord && ['placed', 'preparing', 'ready', 'served', 'active'].includes(ord.status)) {
              const clearT = Math.max(serverClearedTables[normKey] || 0, serverClearedTables[k] || 0);
              const ordTime = ord.placedAt || ord.lastPlacedAt || ord.createdAt || 
                (ord.batches && ord.batches.length > 0 && (ord.batches[0].timestamp || ord.batches[ord.batches.length - 1].timestamp)) || 
                ord.updatedAt || 0;
              const ordTimeMs = typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime();
              if (!clearT || ordTimeMs > (clearT + 3000)) {
                memoryOrders[normKey] = ord;
              }
            }
          });
          memoryLastSync = Date.now();
        }
      }
    } catch (_) {}
  }

  // 3. Query persistent cloud objects on restful-api.dev (Primary & Backup)
  try {
    const rRes = await fetchWithTimeout(CLOUD_SYNC_PRIMARY, {}, 2500);
    if (rRes.ok) {
      const rJson = await rRes.json();
      const cloudMap = (rJson && rJson.data && rJson.data.orders) || (rJson && rJson.orders);
      const cloudCleared = (rJson && rJson.data && rJson.data.clearedTables) || (rJson && rJson.clearedTables) || {};
      if (cloudCleared && typeof cloudCleared === 'object') {
        Object.keys(cloudCleared).forEach(cId => {
          serverClearedTables[cId] = Math.max(serverClearedTables[cId] || 0, cloudCleared[cId] || 0);
        });
      }
      if (cloudMap && typeof cloudMap === 'object') {
        Object.keys(cloudMap).forEach(k => {
          const normKey = k.replace(/^T(\d{2})$/i, 'T-$1');
          const ord = cloudMap[k];
          if (ord && ['placed', 'preparing', 'ready', 'served', 'active'].includes(ord.status)) {
            const clearT = Math.max(serverClearedTables[normKey] || 0, serverClearedTables[k] || 0);
            const ordTime = ord.placedAt || ord.lastPlacedAt || ord.createdAt || 
              (ord.batches && ord.batches.length > 0 && (ord.batches[0].timestamp || ord.batches[ord.batches.length - 1].timestamp)) || 
              ord.updatedAt || 0;
            const ordTimeMs = typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime();
            if (!clearT || ordTimeMs > (clearT + 3000)) {
              memoryOrders[normKey] = ord;
            }
          }
        });
        memoryLastSync = Date.now();
      }
    }
  } catch (_) {
    try {
      const bRes = await fetchWithTimeout(CLOUD_SYNC_BACKUP, {}, 2500);
      if (bRes.ok) {
        const bJson = await bRes.json();
        const bMap = (bJson && bJson.data && bJson.data.orders) || (bJson && bJson.orders);
        if (bMap && typeof bMap === 'object') {
          Object.keys(bMap).forEach(k => {
            const normKey = k.replace(/^T(\d{2})$/i, 'T-$1');
            const ord = bMap[k];
            if (ord && ['placed', 'preparing', 'ready', 'served', 'active'].includes(ord.status)) {
              const clearT = Math.max(serverClearedTables[normKey] || 0, serverClearedTables[k] || 0);
              const ordTime = ord.placedAt || ord.lastPlacedAt || ord.createdAt || 
                (ord.batches && ord.batches.length > 0 && (ord.batches[0].timestamp || ord.batches[ord.batches.length - 1].timestamp)) || 
                ord.updatedAt || 0;
              const ordTimeMs = typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime();
              if (!clearT || ordTimeMs > (clearT + 3000)) {
                memoryOrders[normKey] = ord;
              }
            }
          });
          memoryLastSync = Date.now();
        }
      }
    } catch (_) {}
  }

  // 4. Poll Realtime Stream for all recent events (last 12h) to hydrate active tables
  try {
    const res = await fetchWithTimeout(`${REALTIME_SYNC_URL}/json?poll=1`, {}, 2500);
    if (res.ok) {
      const text = await res.text();
      const lines = text.trim().split('\n');
      const clearedTimes = {};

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
                clearedTimes[k] = Math.max(clearedTimes[k] || 0, msgTime);
                serverClearedTables[k] = Math.max(serverClearedTables[k] || 0, msgTime);
                delete memoryOrders[k];
              });
            } else if (parsed.action === 'ORDER_UPDATE' && parsed.tableId && parsed.order) {
              const normKey = parsed.tableId.replace(/^T(\d{2})$/i, 'T-$1');
              const clearT = clearedTimes[normKey] || serverClearedTables[normKey] || 0;
              const ordTime = parsed.order.updatedAt || parsed.updatedAt || msgTime || 0;
              const ordTimeMs = typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime();

              if (['placed', 'preparing', 'ready', 'served', 'active'].includes(parsed.order.status)) {
                if (clearT === 0 || ordTimeMs > clearT) {
                  memoryOrders[normKey] = parsed.order;
                }
              } else if (parsed.order.status === 'billed' || parsed.order.status === 'empty') {
                delete memoryOrders[normKey];
              }
            } else if (parsed.action === 'SNAPSHOT' && parsed.orders && typeof parsed.orders === 'object') {
              for (const k of Object.keys(parsed.orders)) {
                const normKey = k.replace(/^T(\d{2})$/i, 'T-$1');
                const clearT = clearedTimes[normKey] || serverClearedTables[normKey] || 0;
                const o = parsed.orders[k];
                const ordTime = (o && (o.updatedAt || o.placedAt)) || parsed.updatedAt || 0;
                const ordTimeMs = typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime();

                if (o && ['placed', 'preparing', 'ready', 'served', 'active'].includes(o.status)) {
                  if (clearT === 0 || ordTimeMs > clearT) {
                    memoryOrders[normKey] = o;
                  }
                } else if (o && (o.status === 'billed' || o.status === 'empty')) {
                  delete memoryOrders[normKey];
                }
              }
            }
          }
        } catch (_) {}
      }
      memoryLastSync = Date.now();
      return memoryOrders;
    }
  } catch (e) { }

  return memoryOrders;
}

async function persistCloudOrders(orders) {
  memoryOrders = orders;
  memoryLastSync = Date.now();

  try {
    const localDir = path.join(__dirname, '..', 'data');
    if (!fs.existsSync(localDir)) fs.mkdirSync(localDir, { recursive: true });
    fs.writeFileSync(path.join(localDir, 'orders_cache.json'), JSON.stringify(orders, null, 2), 'utf8');
  } catch (_) {}

  // Broadcast realtime event
  await broadcastCloudEvent({
    action: 'SNAPSHOT',
    orders: orders,
    updatedAt: Date.now()
  }).catch(() => {});

  // Persist to reliable cloud objects on restful-api.dev (must await for serverless environments)
  const payload = {
    name: 'PatelHotel_Global_Order_Store',
    data: {
      orders: orders,
      clearedTables: serverClearedTables,
      updatedAt: Date.now()
    }
  };

  const putReq = (url) => fetchWithTimeout(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }, 2500);

  try {
    await Promise.all([
      putReq(CLOUD_SYNC_PRIMARY).catch(() => {}),
      putReq(CLOUD_SYNC_BACKUP).catch(() => {})
    ]);
  } catch (_) {}

  // If running on local PC server, also push to live Vercel endpoint
  if (!process.env.VERCEL) {
    try {
      await fetchWithTimeout(VERCEL_LIVE_API, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orders: orders })
      }, 2500);
    } catch (_) {}
  }
}

// Pre-warm cloud order store
fetchCloudOrders().catch(() => { });

// Helper: Round-Robin Waiter Assignment with Table Sticky Memory
async function getOrAssignWaiterForTable(tableId, existingOrder) {
  if (existingOrder && existingOrder.assignedWaiter && existingOrder.assignedWaiter !== 'All Staff') {
    return {
      assignedWaiter: existingOrder.assignedWaiter,
      assignedDeviceId: existingOrder.assignedDeviceId || ''
    };
  }
  return { assignedWaiter: 'All Staff', assignedDeviceId: '' };
}

// ─── API: Secure Order Placement ──────────────────────────────────
app.post('/api/orders', async (req, res) => {
  try {
    const { tableId, customerName, items, order: rawOrder } = req.body || {};
    
    // Support either structured items array or complete order object
    let cleanTableId = sanitizeText(String(tableId || (rawOrder && rawOrder.tableId) || ''));
    cleanTableId = cleanTableId.replace(/^T(\d{2})$/i, 'T-$1');

    const cleanCustomerName = sanitizeText(String(customerName || (rawOrder && rawOrder.customerName) || 'Guest'));
    const orderItems = items || (rawOrder && (rawOrder.placedItems || rawOrder.items)) || [];

    if (!cleanTableId) {
      return res.status(400).json({ error: 'Valid Table ID is required' });
    }

    await fetchCloudOrders();

    const family = getTableKeyFamily(cleanTableId);
    const clearTime = Math.max(serverClearedTables[cleanTableId] || 0, ...family.map(k => serverClearedTables[k] || 0));

    if (rawOrder) {
      const rawOrderTime = rawOrder.placedAt || rawOrder.lastPlacedAt || rawOrder.createdAt || 
        (rawOrder.batches && rawOrder.batches.length > 0 && (rawOrder.batches[0].timestamp || rawOrder.batches[rawOrder.batches.length - 1].timestamp)) || 
        rawOrder.updatedAt || 0;
      const rawTimeMs = typeof rawOrderTime === 'number' ? rawOrderTime : new Date(rawOrderTime).getTime();

      // If the table was cleared, and this order is from BEFORE the clear time:
      // DO NOT RESTORE THE GHOST ORDER!
      if (clearTime > 0 && (!rawTimeMs || isNaN(rawTimeMs) || rawTimeMs <= (clearTime + 3000))) {
        return res.status(409).json({ error: 'Table has been cleared by Admin', clearedAt: clearTime });
      }

      // If genuinely placed AFTER clearTime, retire tombstone
      family.forEach(k => {
        delete serverClearedTables[k];
      });

      // Direct whole-order state sync (e.g. status change / ready / served / batch updates)
      memoryOrders[cleanTableId] = {
        ...rawOrder,
        tableId: cleanTableId,
        updatedAt: Date.now()
      };
      await persistCloudOrders(memoryOrders);
      broadcastCloudEvent({
        action: 'ORDER_UPDATE',
        tableId: cleanTableId,
        order: memoryOrders[cleanTableId],
        updatedAt: Date.now()
      }).catch(() => {});
      return res.json({ success: true, order: memoryOrders[cleanTableId] });
    }

    // New order placement (fresh items): retire tombstone
    family.forEach(k => {
      delete serverClearedTables[k];
    });

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    let total = 0;
    const validatedItems = orderItems.map((item, idx) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.qty || item.quantity) || 1;
      total += (price * qty);
      return {
        id: sanitizeText(String(item.id || idx + 1)),
        name: sanitizeText(String(item.name || 'Delicious Dish')),
        price: price,
        qty: qty
      };
    });

    const orderCode = `PATEL_ORD_${cleanTableId}_${Math.floor(100000 + Math.random() * 900000)}`;
    const now = Date.now();

    let existingOrder = memoryOrders[cleanTableId];
    const { assignedWaiter, assignedDeviceId } = await getOrAssignWaiterForTable(cleanTableId, existingOrder);

    if (!existingOrder || existingOrder.status === 'billed' || existingOrder.status === 'empty' || !existingOrder.placedItems || existingOrder.placedItems.length === 0) {
      existingOrder = {
        tableId: cleanTableId,
        customerName: cleanCustomerName,
        placedAt: now,
        status: 'placed',
        assignedWaiter,
        assignedDeviceId,
        placedItems: validatedItems,
        items: validatedItems,
        totalAmount: total,
        batches: [{
          batchId: 1,
          orderCode,
          items: validatedItems,
          status: 'placed',
          timestamp: now,
          waiterVerified: false
        }],
        updatedAt: now
      };
    } else {
      existingOrder.status = 'placed'; // Alert admin & waiter with new placed items
      existingOrder.assignedWaiter = existingOrder.assignedWaiter || assignedWaiter;
      existingOrder.assignedDeviceId = existingOrder.assignedDeviceId || assignedDeviceId;
      existingOrder.updatedAt = now;

      const existingBatchesCount = (existingOrder.batches || []).length;
      const newBatchId = existingBatchesCount + 1;

      const newBatch = {
        batchId: newBatchId,
        orderCode,
        items: validatedItems,
        status: 'placed',
        timestamp: now,
        waiterVerified: false
      };

      existingOrder.batches = existingOrder.batches || [];
      existingOrder.batches.push(newBatch);

      existingOrder.placedItems = existingOrder.placedItems || [];
      validatedItems.forEach(vi => {
        const existIdx = existingOrder.placedItems.findIndex(pi => (pi && vi && String(pi.id) === String(vi.id)) || (pi && vi && pi.name === vi.name));
        if (existIdx >= 0) {
          existingOrder.placedItems[existIdx].qty = (parseInt(existingOrder.placedItems[existIdx].qty) || 0) + (parseInt(vi.qty) || 1);
        } else {
          existingOrder.placedItems.push(vi);
        }
      });
      existingOrder.items = existingOrder.placedItems;
      existingOrder.totalAmount = existingOrder.placedItems.reduce((sum, it) => sum + ((parseFloat(it.price) || 0) * (parseInt(it.qty) || 1)), 0);
    }

    memoryOrders[cleanTableId] = existingOrder;
    await persistCloudOrders(memoryOrders);

    res.json({
      success: true,
      orderCode,
      total: existingOrder.totalAmount || total,
      tableId: cleanTableId,
      order: existingOrder,
      assignedWaiter,
      assignedDeviceId
    });
  } catch (error) {
    console.error('Order API Error:', error);
    res.status(500).json({ error: 'Request processing error' });
  }
});

// ─── API: Bulk Push & Sync Orders ──────────────────────────────────
app.post('/api/orders/sync', async (req, res) => {
  try {
    const { orders } = req.body || {};
    if (orders && typeof orders === 'object') {
      await fetchCloudOrders();
      Object.keys(orders).forEach(tId => {
        const normId = tId.replace(/^T(\d{2})$/i, 'T-$1');
        const ord = orders[tId];
        if (ord && typeof ord === 'object') {
          memoryOrders[normId] = {
            ...ord,
            tableId: normId,
            updatedAt: ord.updatedAt || Date.now()
          };
        }
      });
      await persistCloudOrders(memoryOrders);
    }
    res.json({ success: true, orders: memoryOrders });
  } catch (err) {
    res.status(500).json({ error: 'Sync failed' });
  }
});

// ─── API: Clear All Tables / Reset ────────────────────────────────
app.delete('/api/orders', async (req, res) => {
  try {
    memoryOrders = {};
    serverClearedTables = {};
    const now = Date.now();
    await persistCloudOrders(memoryOrders);
    broadcastCloudEvent({
      action: 'SNAPSHOT',
      orders: {},
      updatedAt: now
    }).catch(() => {});
    res.json({ success: true, message: 'All orders cleared' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear all orders' });
  }
});

// ─── API: Clear / Bill Table Order ────────────────────────────────
app.delete('/api/orders/:tableId', async (req, res) => {
  try {
    let raw = sanitizeText(String(req.params.tableId || ''));
    const keysToDelete = getTableKeyFamily(raw);
    const now = Date.now();

    await fetchCloudOrders();

    keysToDelete.forEach(k => {
      serverClearedTables[k] = now;
      delete memoryOrders[k];
    });

    Object.keys(memoryOrders).forEach(k => {
      const o = memoryOrders[k];
      if (o) {
        const oTid = String(o.tableId || '').toUpperCase();
        if (keysToDelete.includes(oTid) || keysToDelete.includes(k)) {
          delete memoryOrders[k];
        }
      }
    });

    await persistCloudOrders(memoryOrders);

    fetchWithTimeout(`https://patel-hotel-2026-default-rtdb.firebaseio.com/cleared_sessions/${encodeURIComponent(raw.toUpperCase())}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clearedAt: now })
    }, 2000).catch(() => {});

    keysToDelete.forEach(k => {
      fetchWithTimeout(`https://patel-hotel-2026-default-rtdb.firebaseio.com/orders/${encodeURIComponent(k)}.json`, {
        method: 'DELETE'
      }, 2000).catch(() => {});
    });

    broadcastCloudEvent({
      action: 'TABLE_CLEAR',
      tableId: raw,
      aliases: keysToDelete,
      clearedAt: now
    }).catch(() => {});

    res.json({ success: true, tableId: raw, clearedAt: now });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear order' });
  }
});

app.post('/api/orders/clear/:tableId', async (req, res) => {
  try {
    let raw = sanitizeText(String(req.params.tableId || ''));
    const keysToDelete = getTableKeyFamily(raw);
    const now = Date.now();

    await fetchCloudOrders();

    keysToDelete.forEach(k => {
      serverClearedTables[k] = now;
      delete memoryOrders[k];
    });

    Object.keys(memoryOrders).forEach(k => {
      const o = memoryOrders[k];
      if (o) {
        const oTid = String(o.tableId || '').toUpperCase();
        if (keysToDelete.includes(oTid) || keysToDelete.includes(k)) {
          delete memoryOrders[k];
        }
      }
    });

    await persistCloudOrders(memoryOrders);

    fetchWithTimeout(`https://patel-hotel-2026-default-rtdb.firebaseio.com/cleared_sessions/${encodeURIComponent(raw.toUpperCase())}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clearedAt: now })
    }, 2000).catch(() => {});

    keysToDelete.forEach(k => {
      fetchWithTimeout(`https://patel-hotel-2026-default-rtdb.firebaseio.com/orders/${encodeURIComponent(k)}.json`, {
        method: 'DELETE'
      }, 2000).catch(() => {});
    });

    broadcastCloudEvent({
      action: 'TABLE_CLEAR',
      tableId: raw,
      aliases: keysToDelete,
      clearedAt: now
    }).catch(() => {});

    res.json({ success: true, tableId: raw, clearedAt: now });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear order' });
  }
});

// ─── API: Bulk Synchronize / Update Orders from Desktop App ───────
app.put('/api/orders', async (req, res) => {
  try {
    const rawOrders = (req.body && req.body.data && req.body.data.orders) || (req.body && req.body.orders) || req.body;
    if (rawOrders && typeof rawOrders === 'object') {
      await persistCloudOrders(rawOrders);
      return res.json({ success: true, message: 'Cloud orders synchronized' });
    }
    res.status(400).json({ error: 'Invalid orders payload' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update orders' });
  }
});

// ─── API: Trigger Cloud Janitor & Local Archival Sweep ────────────
app.post('/api/desktop/trigger-archive', async (req, res) => {
  try {
    await fetchCloudOrders();
    const active = {};
    let archivedCount = 0;
    Object.keys(memoryOrders).forEach(k => {
      const o = memoryOrders[k];
      if (o && o.status !== 'billed' && o.status !== 'empty' && ((o.placedItems && o.placedItems.length > 0) || (o.items && o.items.length > 0))) {
        active[k] = o;
      } else {
        archivedCount++;
      }
    });
    memoryOrders = active;
    await persistCloudOrders(memoryOrders);
    res.json({ success: true, archivedCount, activeRemaining: Object.keys(active).length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── API: Get Active Orders (Admin, Waiter, KDS, Tables) ────────────
app.get('/api/orders', async (req, res) => {
  try {
    // Refresh from cloud store if last sync is > 1.5 seconds old
    if (Date.now() - memoryLastSync > 1500 || Object.keys(memoryOrders).length === 0) {
      await fetchCloudOrders();
    }

    const activeOrders = {};
    Object.keys(memoryOrders).forEach(key => {
      const order = memoryOrders[key];
      const normKey = key.replace(/^T(\d{2})$/i, 'T-$1');
      if (order && order.status !== 'billed' && order.status !== 'empty') {
        // Enforce Server Tombstone: If order timestamp <= clear time, discard ghost order
        const clearTime = Math.max(serverClearedTables[key] || 0, serverClearedTables[normKey] || 0);
        const ordTime = order.placedAt || order.lastPlacedAt || order.createdAt || 
          (order.batches && order.batches.length > 0 && (order.batches[0].timestamp || order.batches[order.batches.length - 1].timestamp)) || 
          order.updatedAt || 0;
        const ordTimeMs = typeof ordTime === 'number' ? ordTime : new Date(ordTime).getTime();
        if (clearTime > 0 && (!ordTimeMs || ordTimeMs <= (clearTime + 3000))) {
          delete memoryOrders[key];
          delete memoryOrders[normKey];
          return;
        }

        const placed = order.placedItems || order.items || [];
        if (placed.length > 0) {
          let total = order.totalAmount || 0;
          if (!total && placed) {
            total = placed.reduce((acc, it) => acc + ((it.price || 0) * (it.qty || it.quantity || 1)), 0);
          }

          const formattedItems = placed.map((it, idx) => ({
            id: String(it.id || idx + 1),
            name: String(it.name || 'Item'),
            price: Number(it.price || 0),
            qty: Number(it.qty || it.quantity || 1),
            quantity: Number(it.qty || it.quantity || 1)
          }));

          activeOrders[normKey] = {
            ...order,
            tableId: normKey,
            tableNo: normKey,
            table_no: normKey,
            items: formattedItems,
            placedItems: formattedItems,
            totalAmount: total,
            status: order.status || 'placed',
            assignedWaiter: order.assignedWaiter || 'All Staff',
            assignedDeviceId: order.assignedDeviceId || ''
          };
        }
      }
    });

    activeOrders._clearedTables = serverClearedTables;
    res.json(activeOrders);
  } catch (error) {
    console.error('Get Active Orders API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Helper: Validate Device ID
function sanitizeDeviceId(id) {
  if (typeof id !== 'string') return '';
  return id.replace(/[^a-zA-Z0-9_-]/g, '').trim();
}

// ─── API: Staff Heartbeat (Real-time Waiter Login & Presence) ──────
app.post('/api/staff/heartbeat', async (req, res) => {
  try {
    const { deviceId, name, role, status } = req.body || {};
    const cleanDeviceId = sanitizeDeviceId(deviceId);
    if (!cleanDeviceId) {
      return res.status(400).json({ error: 'Valid Device ID required' });
    }

    const now = Date.now();
    const existing = memoryStaff[cleanDeviceId] || {};

    let currentStatus = existing.status || status || 'approved';
    if (status === 'approved' || existing.status === 'approved') {
      currentStatus = 'approved';
    } else if (existing.status === 'rejected' || status === 'rejected') {
      currentStatus = 'rejected';
    }

    const updatedStaff = {
      deviceId: cleanDeviceId,
      name: sanitizeText(name) || existing.name || 'Waiter Staff',
      role: sanitizeText(role) || existing.role || 'Waiter',
      status: currentStatus,
      timestamp: now
    };

    memoryStaff[cleanDeviceId] = updatedStaff;

    res.json({ success: true, status: currentStatus });
  } catch (error) {
    console.error('Heartbeat API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Staff QR Instant One-Time Verification ──────────────────
app.post('/api/staff/verify-qr', async (req, res) => {
  try {
    const { deviceId, qrData, qrCode, name, role } = req.body || {};
    const cleanDeviceId = sanitizeDeviceId(deviceId);
    if (!cleanDeviceId) {
      return res.status(400).json({ error: 'Valid Device ID required' });
    }

    const now = Date.now();
    const approvedStaff = {
      deviceId: cleanDeviceId,
      name: sanitizeText(name) || 'Waiter Staff',
      role: sanitizeText(role) || 'Waiter',
      status: 'approved',
      timestamp: now,
      approvedAt: now
    };

    memoryStaff[cleanDeviceId] = approvedStaff;

    return res.json({ success: true, status: 'approved', message: 'Staff device instantly approved via Admin QR!' });
  } catch (error) {
    console.error('Verify QR API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Staff Approval / Rejection by Admin ─────────────────────
app.post('/api/staff/approval', async (req, res) => {
  try {
    const { deviceId, status } = req.body || {};
    const cleanDeviceId = sanitizeDeviceId(deviceId);
    if (!cleanDeviceId || !status) {
      return res.status(400).json({ error: 'Valid Device ID and status required' });
    }

    const cleanStatus = sanitizeText(status);
    if (memoryStaff[cleanDeviceId]) {
      memoryStaff[cleanDeviceId].status = cleanStatus;
    } else {
      memoryStaff[cleanDeviceId] = { deviceId: cleanDeviceId, status: cleanStatus, timestamp: Date.now() };
    }

    res.json({ success: true, status: cleanStatus });
  } catch (error) {
    console.error('Approval API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Get Staff List ──────────────────────────────────────────
app.get('/api/staff/list', async (req, res) => {
  try {
    res.json({ success: true, staff: memoryStaff });
  } catch (error) {
    console.error('Staff List API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Waiter Verify Order (Direct Waiter Approval) ───────────
app.post('/api/waiter/verify-order', async (req, res) => {
  try {
    const { deviceId, orderCode, tableId, qrData, waiterName } = req.body || {};
    let targetTable = sanitizeText(tableId);
    if (targetTable) targetTable = targetTable.replace(/^T(\d{2})$/i, 'T-$1');

    if (!targetTable && qrData) {
      const cleanQr = sanitizeText(qrData);
      if (cleanQr.includes('PATEL_ORD_')) {
        const parts = cleanQr.split('_');
        if (parts.length >= 3) targetTable = parts[2].replace(/^T(\d{2})$/i, 'T-$1');
      } else if (cleanQr.toLowerCase().includes('table')) {
        targetTable = cleanQr.replace(/table/gi, '').trim().replace(/^T(\d{2})$/i, 'T-$1');
      } else {
        targetTable = cleanQr.trim().replace(/^T(\d{2})$/i, 'T-$1');
      }
    }

    await fetchCloudOrders();
    let order = targetTable ? memoryOrders[targetTable] : null;

    if (!order) {
      const searchTerm = sanitizeText(orderCode || qrData || '');
      Object.keys(memoryOrders).forEach(tKey => {
        const o = memoryOrders[tKey];
        if (o) {
          if (o.tableId === searchTerm || tKey === searchTerm) {
            order = o;
            targetTable = tKey;
          } else if (o.batches) {
            const bMatch = o.batches.find(b => b.orderCode === searchTerm || b.orderCode?.includes(searchTerm) || searchTerm.includes(b.orderCode || ''));
            if (bMatch) {
              order = o;
              targetTable = tKey;
            }
          }
        }
      });
    }

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const cleanWaiterName = sanitizeText(waiterName);
    const nameToSet = (cleanWaiterName && cleanWaiterName !== 'Waiter Staff' && cleanWaiterName !== 'Waiter') ? cleanWaiterName : 'Staff Member';
    order.waiterVerified = true;
    order.waiterName = nameToSet;
    order.verifiedByWaiter = nameToSet;
    order.status = 'preparing';
    order.updatedAt = Date.now();

    if (order.batches) {
      order.batches.forEach(b => {
        b.waiterVerified = true;
        b.waiterName = nameToSet;
        b.verifiedByWaiter = nameToSet;
        b.status = 'preparing';
      });
    }

    memoryOrders[targetTable] = order;
    await persistCloudOrders(memoryOrders);

    res.json({ success: true, tableId: targetTable, verifiedByWaiter: nameToSet, message: 'Order Verified & Approved successfully!' });
  } catch (error) {
    console.error('Verify API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Instant Waiter Accept Order Protocol ────────────────────
app.post('/api/waiter/accept-order', async (req, res) => {
  try {
    const { tableId, waiterName, deviceId } = req.body || {};
    let cleanTableId = sanitizeText(String(tableId || ''));
    cleanTableId = cleanTableId.replace(/^T(\d{2})$/i, 'T-$1');
    if (!cleanTableId) {
      return res.status(400).json({ error: 'Valid Table ID required' });
    }

    await fetchCloudOrders();
    const order = memoryOrders[cleanTableId];
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const nameToSet = sanitizeText(waiterName) || order.assignedWaiter || 'Waiter';
    order.status = 'preparing';
    order.waiterVerified = true;
    order.waiterName = nameToSet;
    order.acceptedAt = Date.now();
    order.updatedAt = Date.now();

    if (order.batches) {
      order.batches.forEach(b => {
        b.status = 'preparing';
        b.waiterVerified = true;
        b.waiterName = nameToSet;
      });
    }

    memoryOrders[cleanTableId] = order;
    await persistCloudOrders(memoryOrders);

    res.json({ success: true, tableId: cleanTableId, acceptedBy: nameToSet, status: 'preparing' });
  } catch (error) {
    console.error('Accept Order API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Dynamic Native Hindi TTS Audio Streamer & Cache ────────────
app.get('/api/tts', async (req, res) => {
  try {
    const text = (req.query.text || '').trim();
    if (!text) return res.status(400).send('Text required');

    const url = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=hi&client=tw-ob&q=' + encodeURIComponent(text);
    const audioRes = await fetchWithTimeout(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }, 4000);

    if (!audioRes.ok) {
      return res.status(audioRes.status).send('TTS upstream error');
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    const arrayBuffer = await audioRes.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    res.status(500).send('TTS server error: ' + err.message);
  }
});

module.exports = app;
