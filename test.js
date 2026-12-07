/**
 * Automated tests for Express Frontend Application.
 * Run with: npm test
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { app } = require('./server');

function startTestServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('GET / returns HTML dashboard page', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Express &amp; Flask CI\/CD Deployment/);
  } finally {
    server.close();
  }
});

test('GET /health returns healthy JSON status', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'healthy');
    assert.equal(data.service, 'express-frontend');
    assert.equal(typeof data.uptime_seconds, 'number');
  } finally {
    server.close();
  }
});

test('GET /api/status returns frontend and backend status object', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/status`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.frontend.service, 'express-frontend');
    assert.equal(data.frontend.status, 'running');
    assert.equal(typeof data.backend.connected, 'boolean');
  } finally {
    server.close();
  }
});
