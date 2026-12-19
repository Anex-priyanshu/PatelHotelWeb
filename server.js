const express = require('express');
const path = require('path');
const apiApp = require('./api/index.js');

const app = express();
const PORT = process.env.PORT || 3000;

// API Routes
app.use(apiApp);

// Encrypted 30-character production routes
app.get('/A2E9B4C1D6E3F8A2E9B4C1D6E3F71D', (req, res) => {
  res.sendFile(path.join(__dirname, 'order.html'));
});

app.get('/P9K7X2M4R8Q1W5Z3Y0T6B2C4D8E09F', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/B4C1D6E3F7F8A2E9B4C1D6E3F7F89B', (req, res) => {
  res.sendFile(path.join(__dirname, 'bill.html'));
});

app.get('/E9B4C1D6E7F8A2E9B4C1D6E3F7F83F', (req, res) => {
  res.sendFile(path.join(__dirname, 'waiter.html'));
});

app.get('/admin-download', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-download.html'));
});

app.get(/^\/[A-Za-z0-9]{30}$/, (req, res) => {
  res.sendFile(path.join(__dirname, 'order.html'));
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Serve Static Frontend Files
app.use(express.static(__dirname));

if (require.main === module) app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🏨 Patel Hotel Local Dev Server Running!`);
  console.log(`🌐 Website URL       : http://localhost:${PORT}/`);
  console.log(`🍽️ Table Order Link : http://localhost:${PORT}/A2E9B4C1D6E3F8A2E9B4C1D6E3F71D?table=P9K7X2M4R8Q1W5Z3Y0T6B2C4D8E09F`);
  console.log(`🛡️ Admin Dashboard   : http://localhost:${PORT}/P9K7X2M4R8Q1W5Z3Y0T6B2C4D8E09F`);
  console.log(`🧾 Bill Invoice     : http://localhost:${PORT}/B4C1D6E3F7F8A2E9B4C1D6E3F7F89B?table=P9K7X2M4R8Q1W5Z3Y0T6B2C4D8E09F`);
  console.log(`🧑‍🍳 Waiter Web App   : http://localhost:${PORT}/E9B4C1D6E7F8A2E9B4C1D6E3F7F83F`);
  console.log(`====================================================`);
});

module.exports = app;
