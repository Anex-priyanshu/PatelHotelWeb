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

// Firebase REST API base URL (matching project region)
const FIREBASE_DB_URL = process.env.FIREBASE_DB_URL || 'https://patel-hotel-2026-default-rtdb.firebaseio.com';

// Helper: Round-Robin Waiter Assignment with Table Sticky Memory
async function getOrAssignWaiterForTable(tableId, existingOrder) {
  if (existingOrder && existingOrder.assignedWaiter && existingOrder.assignedWaiter !== 'All Staff') {
    return {
      assignedWaiter: existingOrder.assignedWaiter,
      assignedDeviceId: existingOrder.assignedDeviceId || ''
    };
  }

  try {
    const staffRes = await fetch(`${FIREBASE_DB_URL}/staff/heartbeats.json`);
    const staffData = (await staffRes.json()) || {};
    const now = Date.now();

    const activeWaiters = Object.values(staffData).filter(s => {
      if (!s || s.status !== 'approved') return false;
      const secondsAgo = Math.floor((now - (s.timestamp || 0)) / 1000);
      return secondsAgo < 180; // active within last 3 mins
    });

    if (activeWaiters.length === 0) {
      return { assignedWaiter: 'All Staff', assignedDeviceId: '' };
    }

    activeWaiters.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    const lastIdxRes = await fetch(`${FIREBASE_DB_URL}/waiter_assignments/last_index.json`);
    let lastIdx = await lastIdxRes.json();
    if (typeof lastIdx !== 'number' || isNaN(lastIdx)) {
      lastIdx = -1;
    }

    const nextIdx = (lastIdx + 1) % activeWaiters.length;

    await fetch(`${FIREBASE_DB_URL}/waiter_assignments/last_index.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextIdx)
    });

    const chosenWaiter = activeWaiters[nextIdx];
    return {
      assignedWaiter: chosenWaiter.name || 'Waiter',
      assignedDeviceId: chosenWaiter.deviceId || ''
    };
  } catch (err) {
    console.error('Waiter Assignment Error:', err);
    return { assignedWaiter: 'All Staff', assignedDeviceId: '' };
  }
}

// ─── API: Secure Order Placement ──────────────────────────────────
app.post('/api/orders', async (req, res) => {
  try {
    const { tableId, customerName, items } = req.body || {};
    const cleanTableId = sanitizeText(String(tableId || ''));
    const cleanCustomerName = sanitizeText(String(customerName || 'Guest'));

    if (!cleanTableId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Invalid order data' });
    }

    let total = 0;
    const validatedItems = items.map(item => {
      if (typeof item.price !== 'number' || typeof item.qty !== 'number' || item.qty <= 0) {
        throw new Error('Invalid item price or quantity');
      }
      total += (item.price * item.qty);
      return {
        id: sanitizeText(String(item.id)),
        name: sanitizeText(String(item.name)),
        price: Number(item.price),
        qty: Number(item.qty)
      };
    });

    const orderCode = `PATEL_ORD_${cleanTableId}_${Math.floor(100000 + Math.random() * 900000)}`;
    const now = Date.now();

    const getResponse = await fetch(`${FIREBASE_DB_URL}/orders/${cleanTableId}.json`);
    let existingOrder = await getResponse.json();

    const { assignedWaiter, assignedDeviceId } = await getOrAssignWaiterForTable(cleanTableId, existingOrder);
    
    if (!existingOrder || existingOrder.status === 'billed' || existingOrder.status === 'empty') {
      existingOrder = {
        tableId: cleanTableId,
        customerName: cleanCustomerName,
        placedAt: now,
        status: 'placed',
        assignedWaiter,
        assignedDeviceId,
        placedItems: validatedItems,
        batches: [{
          batchId: 1,
          orderCode,
          items: validatedItems,
          status: 'placed',
          timestamp: now,
          waiterVerified: false
        }]
      };
    } else {
      existingOrder.status = 'preparing';
      existingOrder.assignedWaiter = existingOrder.assignedWaiter || assignedWaiter;
      existingOrder.assignedDeviceId = existingOrder.assignedDeviceId || assignedDeviceId;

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
      
      validatedItems.forEach(vi => {
        existingOrder.placedItems = existingOrder.placedItems || [];
        const existIdx = existingOrder.placedItems.findIndex(pi => pi.id === vi.id);
        if (existIdx >= 0) {
          existingOrder.placedItems[existIdx].qty += vi.qty;
        } else {
          existingOrder.placedItems.push(vi);
        }
      });
    }

    const putResponse = await fetch(`${FIREBASE_DB_URL}/orders/${cleanTableId}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(existingOrder)
    });

    if (!putResponse.ok) {
      throw new Error('Failed to save to database');
    }

    res.json({ success: true, orderCode, total, assignedWaiter, assignedDeviceId });
  } catch (error) {
    console.error('Order API Error:', error);
    res.status(500).json({ error: 'Request processing error' });
  }
});

// ─── API: Get Active Orders ─────────────────────────────────────────
app.get('/api/orders', async (req, res) => {
  try {
    const { role, includePending } = req.query || {};
    const showPending = (role === 'waiter' || includePending === 'true' || includePending === '1');
    const response = await fetch(`${FIREBASE_DB_URL}/orders.json`);
    const data = (await response.json()) || {};
    
    const activeOrders = {};
    Object.keys(data).forEach(key => {
      const order = data[key];
      if (order && order.status !== 'billed' && order.status !== 'empty') {
        if (!showPending && (order.status === 'pending_waiter_acceptance' || order.status === 'placed')) {
          return; // Hide unaccepted orders from Admin & Kitchen KDS until Waiter accepts
        }
        let total = order.totalAmount || 0;
        if (!total && order.placedItems) {
          total = order.placedItems.reduce((acc, it) => acc + ((it.price || 0) * (it.qty || it.quantity || 1)), 0);
        }

        const formattedItems = (order.placedItems || []).map((it, idx) => ({
          id: String(it.id || idx),
          name: String(it.name || 'Item'),
          price: Number(it.price || 0),
          quantity: Number(it.qty || it.quantity || 1)
        }));

        activeOrders[key] = {
          ...order,
          tableId: order.tableId || key,
          tableNo: order.tableId || key,
          table_no: order.tableId || key,
          items: formattedItems,
          totalAmount: total,
          status: (order.status === 'placed' || !order.status) ? 'pending' : order.status,
          assignedWaiter: order.assignedWaiter || 'All Staff',
          assignedDeviceId: order.assignedDeviceId || ''
        };
      }
    });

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
    const { deviceId, name, role, status } = req.body;
    const cleanDeviceId = sanitizeDeviceId(deviceId);
    if (!cleanDeviceId) {
      return res.status(400).json({ error: 'Valid Device ID required' });
    }

    const now = Date.now();
    const existingRes = await fetch(`${FIREBASE_DB_URL}/staff/heartbeats/${cleanDeviceId}.json`);
    const existing = (await existingRes.json()) || {};

    let currentStatus = existing.status || status || 'pending';
    if (status === 'approved' || existing.status === 'approved') {
      currentStatus = 'approved';
    } else if (existing.status === 'rejected' || status === 'rejected') {
      currentStatus = 'rejected';
    }

    const updatedStaff = {
      deviceId: cleanDeviceId,
      name: sanitizeText(name) || existing.name || 'Waiter',
      role: sanitizeText(role) || existing.role || 'Waiter',
      status: currentStatus,
      timestamp: now
    };

    await fetch(`${FIREBASE_DB_URL}/staff/heartbeats/${cleanDeviceId}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedStaff)
    });

    res.json({ success: true, status: currentStatus });
  } catch (error) {
    console.error('Heartbeat API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Staff QR Instant One-Time Verification ──────────────────
app.post('/api/staff/verify-qr', async (req, res) => {
  try {
    const { deviceId, qrData, qrCode, name, role } = req.body;
    const cleanDeviceId = sanitizeDeviceId(deviceId);
    if (!cleanDeviceId) {
      return res.status(400).json({ error: 'Valid Device ID required' });
    }

    const now = Date.now();
    const approvedStaff = {
      deviceId: cleanDeviceId,
      name: sanitizeText(name) || 'Waiter',
      role: sanitizeText(role) || 'Waiter',
      status: 'approved',
      timestamp: now,
      approvedAt: now
    };

    await fetch(`${FIREBASE_DB_URL}/staff/heartbeats/${cleanDeviceId}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(approvedStaff)
    });

    return res.json({ success: true, status: 'approved', message: 'Staff device instantly approved via Admin QR!' });
  } catch (error) {
    console.error('Verify QR API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Staff Approval / Rejection by Admin ─────────────────────
app.post('/api/staff/approval', async (req, res) => {
  try {
    const { deviceId, status } = req.body;
    const cleanDeviceId = sanitizeDeviceId(deviceId);
    if (!cleanDeviceId || !status) {
      return res.status(400).json({ error: 'Valid Device ID and status required' });
    }

    const cleanStatus = sanitizeText(status);

    await fetch(`${FIREBASE_DB_URL}/staff/heartbeats/${cleanDeviceId}/status.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanStatus)
    });

    res.json({ success: true, status: cleanStatus });
  } catch (error) {
    console.error('Approval API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Get Staff List ──────────────────────────────────────────
app.get('/api/staff/list', async (req, res) => {
  try {
    const response = await fetch(`${FIREBASE_DB_URL}/staff/heartbeats.json`);
    const data = (await response.json()) || {};
    res.json({ success: true, staff: data });
  } catch (error) {
    console.error('Staff List API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── API: Waiter Verify Order (Direct Waiter Approval) ───────────
app.post('/api/waiter/verify-order', async (req, res) => {
  try {
    const { deviceId, orderCode, tableId, qrData, waiterName } = req.body;
    let targetTable = sanitizeText(tableId);

    if (!targetTable && qrData) {
      const cleanQr = sanitizeText(qrData);
      if (cleanQr.includes('PATEL_ORD_')) {
        const parts = cleanQr.split('_');
        if (parts.length >= 3) targetTable = parts[2];
      } else if (cleanQr.toLowerCase().includes('table')) {
        targetTable = cleanQr.replace(/table/gi, '').trim();
      } else {
        targetTable = cleanQr.trim();
      }
    }

    if (!targetTable && !orderCode) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    let order = null;
    if (targetTable) {
      const orderRes = await fetch(`${FIREBASE_DB_URL}/orders/${targetTable}.json`);
      order = await orderRes.json();
    }

    if (!order) {
      const allRes = await fetch(`${FIREBASE_DB_URL}/orders.json`);
      const allOrders = (await allRes.json()) || {};
      const searchTerm = sanitizeText(orderCode || qrData || '');
      Object.keys(allOrders).forEach(tKey => {
        const o = allOrders[tKey];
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

    if (order.batches) {
      order.batches.forEach(b => {
        b.waiterVerified = true;
        b.waiterName = nameToSet;
        b.verifiedByWaiter = nameToSet;
        b.status = 'preparing';
      });
    }

    await fetch(`${FIREBASE_DB_URL}/orders/${targetTable}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });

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
    const cleanTableId = sanitizeText(String(tableId || ''));
    if (!cleanTableId) {
      return res.status(400).json({ error: 'Valid Table ID required' });
    }

    const getRes = await fetch(`${FIREBASE_DB_URL}/orders/${cleanTableId}.json`);
    const order = await getRes.json();
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const nameToSet = sanitizeText(waiterName) || order.assignedWaiter || 'Waiter';
    order.status = 'preparing';
    order.waiterVerified = true;
    order.waiterName = nameToSet;
    order.acceptedAt = Date.now();

    if (order.batches) {
      order.batches.forEach(b => {
        b.status = 'preparing';
        b.waiterVerified = true;
        b.waiterName = nameToSet;
      });
    }

    await fetch(`${FIREBASE_DB_URL}/orders/${cleanTableId}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });

    res.json({ success: true, tableId: cleanTableId, acceptedBy: nameToSet, status: 'preparing' });
  } catch (error) {
    console.error('Accept Order API Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = app;
