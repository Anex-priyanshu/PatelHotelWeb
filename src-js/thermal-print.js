/**
 * Patel Hotel - Thermal Printer (ESC/POS)
 * Supports WebSerial API for USB/Bluetooth thermal printers
 * Fallback: Window print dialog
 */

class ThermalPrinter {
  constructor() {
    this.port = null;
    this.writer = null;
    this.connected = false;
  }

  // ─── ESC/POS Command Bytes ───────────────────────────────────
  ESC = 0x1B;
  GS  = 0x1D;
  LF  = 0x0A;

  cmd(...bytes) { return new Uint8Array(bytes); }

  INIT()           { return this.cmd(this.ESC, 0x40); }
  BOLD_ON()        { return this.cmd(this.ESC, 0x45, 1); }
  BOLD_OFF()       { return this.cmd(this.ESC, 0x45, 0); }
  ALIGN_CENTER()   { return this.cmd(this.ESC, 0x61, 1); }
  ALIGN_LEFT()     { return this.cmd(this.ESC, 0x61, 0); }
  ALIGN_RIGHT()    { return this.cmd(this.ESC, 0x61, 2); }
  FONT_BIG()       { return this.cmd(this.GS,  0x21, 0x11); }
  FONT_NORMAL()    { return this.cmd(this.GS,  0x21, 0x00); }
  CUT()            { return this.cmd(this.GS,  0x56, 0x41, 0); }
  LINE()           { return this.text('--------------------------------\n'); }
  DLINE()          { return this.text('================================\n'); }

  text(str) {
    return new TextEncoder().encode(str);
  }

  newlines(n = 1) {
    return new Uint8Array(Array(n).fill(this.LF));
  }

  // Pad string to fixed width
  padRight(str, len) {
    return String(str).padEnd(len, ' ').slice(0, len);
  }
  padLeft(str, len) {
    return String(str).padStart(len, ' ').slice(-len);
  }

  // ─── Connect via WebSerial ───────────────────────────────────
  async connect() {
    if (!('serial' in navigator)) {
      throw new Error('WebSerial not supported. Use Chrome or Edge browser.');
    }
    try {
      this.port = await navigator.serial.requestPort();
      await this.port.open({ baudRate: 9600 });
      this.writer = this.port.writable.getWriter();
      this.connected = true;
      return true;
    } catch (err) {
      throw new Error('Could not connect to printer: ' + err.message);
    }
  }

  async disconnect() {
    if (this.writer) {
      this.writer.releaseLock();
      this.writer = null;
    }
    if (this.port) {
      await this.port.close();
      this.port = null;
    }
    this.connected = false;
  }

  async write(data) {
    if (!this.connected || !this.writer) throw new Error('Printer not connected');
    await this.writer.write(data);
  }

  // ─── Format & Print Bill ─────────────────────────────────────
  async printBill(bill) {
    const chunks = [];

    // Header
    chunks.push(this.INIT());
    chunks.push(this.ALIGN_CENTER());
    chunks.push(this.BOLD_ON());
    chunks.push(this.FONT_BIG());
    chunks.push(this.text('PATEL HOTEL\n'));
    chunks.push(this.FONT_NORMAL());
    if (bill.hotelInfo.address) chunks.push(this.text(bill.hotelInfo.address + '\n'));
    const phones = [bill.hotelInfo.phone, bill.hotelInfo.phone2].filter(Boolean).join(' / ');
    if (phones) chunks.push(this.text('Tel: ' + phones + '\n'));
    if (bill.hotelInfo.email) chunks.push(this.text('Email: ' + bill.hotelInfo.email + '\n'));
    if (bill.hotelInfo.gstin) chunks.push(this.text('GSTIN: ' + bill.hotelInfo.gstin + '\n'));
    chunks.push(this.BOLD_OFF());
    chunks.push(this.DLINE());

    // Bill Info
    chunks.push(this.ALIGN_LEFT());
    chunks.push(this.text('Bill No : ' + bill.billNo + '\n'));
    chunks.push(this.text('Table   : ' + bill.tableId + '\n'));
    if (bill.customerName) {
      chunks.push(this.text('Customer: ' + bill.customerName + '\n'));
    }
    chunks.push(this.text('Date    : ' + new Date(bill.billedAt).toLocaleString('en-IN') + '\n'));
    chunks.push(this.text('Payment : ' + (bill.paymentMode || 'Cash').toUpperCase() + '\n'));
    chunks.push(this.LINE());

    // Items header (17 + 4 + 11 = 32 chars total)
    chunks.push(this.BOLD_ON());
    chunks.push(this.text(this.padRight('Item', 17) + this.padRight('Qty', 4) + this.padLeft('Amt', 11) + '\n'));
    chunks.push(this.BOLD_OFF());
    chunks.push(this.LINE());

    // Items
    for (const item of bill.items) {
      const lineTotal = item.price * item.qty;
      chunks.push(this.text(this.padRight(item.name, 17) + this.padRight(item.qty, 4) + this.padLeft('₹' + lineTotal, 11) + '\n'));
    }

    chunks.push(this.LINE());

    // Totals
    chunks.push(this.ALIGN_RIGHT());
    chunks.push(this.DLINE());
    chunks.push(this.BOLD_ON());
    chunks.push(this.text('TOTAL: ₹' + (bill.subtotal || bill.total).toFixed(2) + '\n'));
    chunks.push(this.BOLD_OFF());
    chunks.push(this.DLINE());

    // Footer
    chunks.push(this.ALIGN_CENTER());
    chunks.push(this.text('FSSAI: ' + bill.hotelInfo.fssai + '\n'));
    chunks.push(this.text('Thank you for visiting!\n'));
    chunks.push(this.text('Aapka swagat hai! 🙏\n'));
    chunks.push(this.newlines(3));
    chunks.push(this.CUT());

    // Send all
    for (const chunk of chunks) {
      await this.write(chunk);
    }
  }

  // ─── Fallback: Browser Print ─────────────────────────────────
  static browserPrint(bill) {
    const win = window.open('B4C1D6E3F7F8A2E9B4C1D6E3F7F89B', '_blank');
    // Bill page reads from localStorage - pass bill no
    localStorage.setItem('patelhotel_current_bill', JSON.stringify(bill));
    setTimeout(() => { if (win) win.print(); }, 1200);
  }
}

// Singleton instance
const printer = new ThermalPrinter();

// ─── Attempt thermal print, fallback to browser print ────────
async function printBillSmart(bill) {
  if ('serial' in navigator) {
    const useSerial = confirm(
      '🖨️ Thermal Printer\n\nClick OK to print via USB thermal printer\nClick Cancel to use browser print dialog'
    );
    if (useSerial) {
      try {
        if (!printer.connected) await printer.connect();
        await printer.printBill(bill);
        await printer.disconnect();
        return;
      } catch (err) {
        alert('Thermal printer error: ' + err.message + '\n\nFalling back to browser print...');
      }
    }
  }
  // Browser print fallback
  localStorage.setItem('patelhotel_current_bill', JSON.stringify(bill));
  window.open('B4C1D6E3F7F8A2E9B4C1D6E3F7F89B?print=1', '_blank', 'width=400,height=700');
}
