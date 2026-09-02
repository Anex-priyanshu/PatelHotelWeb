/**
 * Patel Hotel — System Database Engine (IndexedDB + BroadcastChannel)
 * 100% Local Disk Storage — Zero Cloud Dependency
 */

const DB_NAME = 'PatelHotelSystemDB';
const DB_VERSION = 1;

let dbInstance = null;
let systemChannel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    systemChannel = new BroadcastChannel('patelhotel_system_channel');
  }
} catch(e) {
  systemChannel = null;
}

/**
 * Open or initialize IndexedDB
 */
function openSystemDB() {
  return new Promise((resolve, reject) => {
    if (dbInstance) return resolve(dbInstance);

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = e.target.result;

      // 1. Orders Store (Active Table Orders)
      if (!db.objectStoreNames.contains('orders')) {
        const orderStore = db.createObjectStore('orders', { keyPath: 'tableId' });
        orderStore.createIndex('status', 'status', { unique: false });
        orderStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // 2. Order History Store (Completed Billed Orders)
      if (!db.objectStoreNames.contains('history')) {
        const historyStore = db.createObjectStore('history', { keyPath: 'billNo' });
        historyStore.createIndex('tableId', 'tableId', { unique: false });
        historyStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      // 3. Menu Store (Customizable Menu Items)
      if (!db.objectStoreNames.contains('menu')) {
        db.createObjectStore('menu', { keyPath: 'id' });
      }

      // 4. Settings Store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' });
      }
    };

    request.onsuccess = (e) => {
      dbInstance = e.target.result;
      resolve(dbInstance);
    };

    request.onerror = (e) => {
      console.error('System DB Error:', e.target.error);
      reject(e.target.error);
    };
  });
}

// ─── ORDER OPERATIONS ──────────────────────────────────────────

async function dbSaveOrder(orderData) {
  const db = await openSystemDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('orders', 'readwrite');
    const store = tx.objectStore('orders');
    orderData.updatedAt = new Date().toISOString();
    store.put(orderData);

    tx.oncomplete = () => {
      broadcastSystemEvent('order_updated', orderData);
      resolve(true);
    };
    tx.onerror = () => reject(tx.error);
  });
}

async function dbGetOrder(tableId) {
  const db = await openSystemDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('orders', 'readonly');
    const store = tx.objectStore('orders');
    const req = store.get(tableId);

    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAllOrders() {
  const db = await openSystemDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('orders', 'readonly');
    const store = tx.objectStore('orders');
    const req = store.getAll();

    req.onsuccess = () => {
      const map = {};
      (req.result || []).forEach(o => map[o.tableId] = o);
      resolve(map);
    };
    req.onerror = () => reject(req.error);
  });
}

async function dbArchiveOrder(tableId, billData) {
  const db = await openSystemDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['orders', 'history'], 'readwrite');
    
    // Save to history
    if (billData && billData.billNo) {
      tx.objectStore('history').put(billData);
    }

    // Reset active table order
    const emptyOrder = {
      tableId,
      status: 'empty',
      custName: '',
      items: [],
      updatedAt: new Date().toISOString()
    };
    tx.objectStore('orders').put(emptyOrder);

    tx.oncomplete = () => {
      broadcastSystemEvent('order_archived', { tableId, billNo: billData?.billNo });
      resolve(true);
    };
    tx.onerror = () => reject(tx.error);
  });
}

async function dbGetHistory() {
  const db = await openSystemDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('history', 'readonly');
    const store = tx.objectStore('history');
    const req = store.getAll();

    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

// ─── SETTINGS OPERATIONS ───────────────────────────────────────

async function dbSaveSettings(settingsObj) {
  const db = await openSystemDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', 'readwrite');
    const store = tx.objectStore('settings');
    store.put({ id: 'config', ...settingsObj });

    tx.oncomplete = () => {
      broadcastSystemEvent('settings_updated', settingsObj);
      resolve(true);
    };
    tx.onerror = () => reject(tx.error);
  });
}

async function dbGetSettings() {
  const db = await openSystemDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', 'readonly');
    const store = tx.objectStore('settings');
    const req = store.get('config');

    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

// ─── SYSTEM BACKUP & RESTORE (CSV FORMAT) ───────────────────────

async function exportSystemBackup() {
  const db = await openSystemDB();
  const orders = await dbGetAllOrders();
  const history = await dbGetHistory();
  const settings = await dbGetSettings();

  const lines = ['RecordType,BillNo_TableId,CustomerName,Timestamp,Items,Subtotal,Discount,Tax,GrandTotal,Status'];

  if (settings) {
    const sName = (settings.hotelName || 'PATEL HOTEL').replace(/"/g, '""');
    lines.push(`SETTINGS,CONFIG,"${sName}","${settings.updatedAt || new Date().toISOString()}","","","","","","ACTIVE"`);
  }

  (history || []).forEach(h => {
    const billNo = h.billNo || '';
    const tableId = h.tableId || '';
    const custName = (h.custName || 'Walk-in Guest').replace(/"/g, '""');
    const itemsStr = (h.items || []).map(i => `${i.qty}x ${i.name}`).join('; ').replace(/"/g, '""');
    lines.push(`HISTORY,"${billNo} (Table ${tableId})","${custName}","${h.timestamp || ''}","${itemsStr}",${h.subtotal || 0},${h.discount || 0},${h.tax || 0},${h.grandTotal || 0},"BILLED"`);
  });

  Object.values(orders || {}).forEach(o => {
    if (o.status !== 'empty') {
      const custName = (o.custName || 'Guest').replace(/"/g, '""');
      const itemsStr = (o.items || []).map(i => `${i.qty}x ${i.name}`).join('; ').replace(/"/g, '""');
      lines.push(`ACTIVE_ORDER,"Table ${o.tableId}","${custName}","${o.updatedAt || ''}","${itemsStr}","","","","","${o.status}"`);
    }
  });

  const csvContent = lines.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `patel_hotel_backup_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

async function importSystemBackup(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target.result;
        if (file.name.toLowerCase().endsWith('.csv') || content.startsWith('RecordType,')) {
          const lines = content.split(/\r?\n/);
          const db = await openSystemDB();
          const tx = db.transaction(['orders', 'history', 'settings'], 'readwrite');
          
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            const parts = line.match(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g)?.map(p => p.replace(/^,/, '').replace(/^"|"$/g, '').replace(/""/g, '"')) || [];
            if (parts.length < 2) continue;
            const [type, billNoTable, custName, timestamp, itemsStr, subtotal, discount, tax, grandTotal] = parts;

            if (type === 'HISTORY') {
              const billNoMatch = billNoTable.match(/^(\S+)/);
              const billNo = billNoMatch ? billNoMatch[1] : `BILL-${Date.now()}`;
              tx.objectStore('history').put({
                billNo,
                custName,
                timestamp,
                items: parseCsvItems(itemsStr),
                subtotal: parseFloat(subtotal) || 0,
                discount: parseFloat(discount) || 0,
                tax: parseFloat(tax) || 0,
                grandTotal: parseFloat(grandTotal) || 0
              });
            }
          }

          tx.oncomplete = () => {
            broadcastSystemEvent('system_restored', {});
            resolve(true);
          };
          tx.onerror = () => reject(tx.error);
        } else {
          // JSON Backup Import Compatibility
          const data = JSON.parse(content);
          if (!data.appName || data.appName !== 'Patel Hotel') {
            return reject(new Error('Invalid backup file format'));
          }

          const db = await openSystemDB();
          const tx = db.transaction(['orders', 'history', 'settings'], 'readwrite');

          if (data.orders) {
            const orderStore = tx.objectStore('orders');
            Object.values(data.orders).forEach(o => orderStore.put(o));
          }
          if (data.history && Array.isArray(data.history)) {
            const historyStore = tx.objectStore('history');
            data.history.forEach(h => historyStore.put(h));
          }
          if (data.settings) {
            tx.objectStore('settings').put({ id: 'config', ...data.settings });
          }

          tx.oncomplete = () => {
            broadcastSystemEvent('system_restored', {});
            resolve(true);
          };
          tx.onerror = () => reject(tx.error);
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsText(file);
  });
}

function parseCsvItems(itemsStr) {
  if (!itemsStr) return [];
  return itemsStr.split('; ').map(part => {
    const match = part.match(/^(\d+)x\s+(.*)$/);
    if (match) {
      return { name: match[2], qty: parseInt(match[1], 10), price: 0 };
    }
    return { name: part, qty: 1, price: 0 };
  });
}

// ─── BROADCAST & EVENT LISTENER ────────────────────────────────

function broadcastSystemEvent(type, payload) {
  try {
    if (systemChannel) systemChannel.postMessage({ type, payload, timestamp: Date.now() });
    window.dispatchEvent(new CustomEvent('systemDbUpdate', { detail: { type, payload } }));
  } catch (err) {
    console.warn('Broadcast channel error:', err);
  }
}

function onSystemDbEvent(callback) {
  if (systemChannel) {
    systemChannel.onmessage = (e) => {
      if (callback) callback(e.data);
    };
  }
  window.addEventListener('systemDbUpdate', (e) => {
    if (callback) callback(e.detail);
  });
}

// Auto Initialize
openSystemDB().catch(console.error);
