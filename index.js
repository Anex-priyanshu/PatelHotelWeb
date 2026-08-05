/**
 * Vercel Serverless Catch-All API Handler
 */
let app;
let initError = null;

try {
  app = require('../server');
} catch (err) {
  initError = err;
  console.error('[VERCEL API ERROR]', err);
}

module.exports = (req, res) => {
  if (initError) {
    return res.status(500).json({
      error: 'Initialization Error',
      message: initError.message,
      stack: initError.stack
    });
  }
  app(req, res);
};
