const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const app = require('./server');

test('public pages, static assets and API health respond locally', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;

  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /Patel Hotel/);
  assert.equal((html.match(/src="order-system\.js"/g) || []).length, 1);

  for (const [route, contentType] of [
    ['/style.css', /text\/css/],
    ['/jsQR.min.js', /javascript/],
    ['/admin-download', /text\/html/],
    ['/0123456789abcdef0123456789abcd', /text\/html/],
  ]) {
    const response = await fetch(`${base}${route}`);
    assert.equal(response.status, 200, route);
    assert.match(response.headers.get('content-type'), contentType, route);
    await response.text();
  }

  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');

  const missingPage = await fetch(`${base}/missing-page-smoke-check`);
  assert.equal(missingPage.status, 404);
  await missingPage.text();

  const missingApi = await fetch(`${base}/api/missing-route-smoke-check`);
  assert.equal(missingApi.status, 404);
  assert.equal((await missingApi.json()).error, 'API route not found');
});
