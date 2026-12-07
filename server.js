/**
 * Express Frontend Application for Jenkins CI/CD Assignment
 * Author: Disha Kumawat
 */

const express = require('express');
require('dotenv').config();

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const BACKEND_URL = (process.env.BACKEND_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');
const APP_VERSION = process.env.APP_VERSION || '1.0.0';
const START_TIME = Date.now();

app.use(express.json());

/**
 * Helper to fetch JSON from the Flask backend with a safe timeout.
 */
async function fetchBackendJson(path) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(`${BACKEND_URL}${path}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${path}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * GET /health
 * Returns Express application health status for Jenkins verification.
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'express-frontend',
    version: APP_VERSION,
    port: PORT,
    uptime_seconds: Number(((Date.now() - START_TIME) / 1000).toFixed(2)),
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /api/status
 * Checks both Express status and live Flask backend connectivity.
 */
app.get('/api/status', async (req, res) => {
  const started = Date.now();
  try {
    const [backendHealth, backendMessage] = await Promise.all([
      fetchBackendJson('/health'),
      fetchBackendJson('/api/message'),
    ]);

    res.status(200).json({
      frontend: {
        service: 'express-frontend',
        status: 'running',
        port: PORT,
        version: APP_VERSION,
      },
      backend: {
        connected: true,
        url: BACKEND_URL,
        latency_ms: Date.now() - started,
        health: backendHealth,
        message: backendMessage,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(200).json({
      frontend: {
        service: 'express-frontend',
        status: 'running',
        port: PORT,
        version: APP_VERSION,
      },
      backend: {
        connected: false,
        url: BACKEND_URL,
        latency_ms: Date.now() - started,
        error: error.message || 'Unable to reach Flask backend',
      },
      timestamp: new Date().toISOString(),
    });
  }
});

/**
 * GET /
 * Serves an attractive status dashboard page that tests the Flask backend API.
 */
app.get('/', (req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Jenkins CI/CD — Express & Flask Status</title>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #0f172a;
      --ok-bg: #ecfdf5;
      --ok-text: #047857;
      --err-bg: #fef2f2;
      --err-text: #b91c1c;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      padding: 40px 20px;
    }
    .container {
      max-width: 860px;
      margin: 0 auto;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 28px;
    }
    h1 { font-size: 1.75rem; font-weight: 700; letter-spacing: -0.02em; }
    .subtitle { color: var(--muted); font-size: 0.95rem; margin-top: 4px; }
    button {
      background: var(--accent);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 10px 18px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { opacity: 0.9; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 22px;
    }
    .card h2 { font-size: 1.05rem; margin-bottom: 12px; }
    .row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #f1f5f9;
      font-size: 0.92rem;
    }
    .row:last-child { border-bottom: none; }
    .label { color: var(--muted); }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.85rem; }
    .status-box {
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
      margin-bottom: 14px;
    }
    .ok { background: var(--ok-bg); color: var(--ok-text); }
    .err { background: var(--err-bg); color: var(--err-text); }
    pre {
      background: #0f172a;
      color: #e2e8f0;
      padding: 16px;
      border-radius: 10px;
      overflow-x: auto;
      font-size: 0.82rem;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>Express &amp; Flask CI/CD Deployment</h1>
        <p class="subtitle">Deployed on AWS EC2 via Jenkins Pipelines · Author: Disha Kumawat</p>
      </div>
      <button id="refreshBtn" type="button">Check Backend Connection</button>
    </header>

    <div class="grid">
      <section class="card">
        <h2>Express Frontend (Port ${PORT})</h2>
        <div class="status-box ok">Online · Serving Web Interface</div>
        <div class="row"><span class="label">Service</span><span class="mono">express-frontend</span></div>
        <div class="row"><span class="label">Version</span><span class="mono">${APP_VERSION}</span></div>
        <div class="row"><span class="label">Target Backend</span><span class="mono">${BACKEND_URL}</span></div>
      </section>

      <section class="card">
        <h2>Flask Backend Connection</h2>
        <div id="backendBadge" class="status-box">Checking backend status...</div>
        <div class="row"><span class="label">API Message</span><span id="backendMessage">—</span></div>
        <div class="row"><span class="label">Response Latency</span><span id="backendLatency" class="mono">—</span></div>
        <div class="row"><span class="label">Last Checked</span><span id="checkedAt" class="mono">—</span></div>
      </section>
    </div>

    <section class="card">
      <h2>Live /api/status JSON Payload</h2>
      <pre id="rawJson">Loading...</pre>
    </section>
  </div>

  <script>
    async function checkStatus() {
      const badge = document.getElementById('backendBadge');
      const msgEl = document.getElementById('backendMessage');
      const latEl = document.getElementById('backendLatency');
      const timeEl = document.getElementById('checkedAt');
      const rawEl = document.getElementById('rawJson');

      try {
        const res = await fetch('/api/status');
        const data = await res.json();
        rawEl.textContent = JSON.stringify(data, null, 2);
        timeEl.textContent = new Date(data.timestamp).toLocaleTimeString();
        latEl.textContent = (data.backend.latency_ms ?? 0) + ' ms';

        if (data.backend.connected) {
          badge.className = 'status-box ok';
          badge.textContent = 'Connected · Flask Backend Healthy';
          msgEl.textContent = data.backend.message?.message || 'Connected';
        } else {
          badge.className = 'status-box err';
          badge.textContent = 'Disconnected · ' + (data.backend.error || 'Backend unreachable');
          msgEl.textContent = 'Unavailable';
        }
      } catch (err) {
        badge.className = 'status-box err';
        badge.textContent = 'Error checking /api/status';
        rawEl.textContent = String(err);
      }
    }

    document.getElementById('refreshBtn').addEventListener('click', checkStatus);
    checkStatus();
  </script>
</body>
</html>`);
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express frontend running on http://0.0.0.0:${PORT} (Backend: ${BACKEND_URL})`);
  });
}

module.exports = { app };
