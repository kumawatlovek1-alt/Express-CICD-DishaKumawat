# Express Frontend (`Express-CICD-DishaKumawat`)

Node.js Express web application for the Jenkins CI/CD Pipeline college assignment, running on **Port 3000** and managed in production via **PM2**.

## Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Displays the web dashboard and checks Flask backend connectivity |
| `GET` | `/health` | Returns JSON health status (`"healthy"`) and uptime |
| `GET` | `/api/status` | Queries Flask `/health` and `/api/message` and returns combined status |

## Environment Variables

- `PORT` (default: `3000`)
- `BACKEND_URL` (default: `http://127.0.0.1:5000`)
- `APP_VERSION` (default: `1.0.0`)

## Run Locally (Ubuntu / macOS / Windows PowerShell)

```bash
npm install
npm start
```

Open in your browser: `http://127.0.0.1:3000`

## Run Automated Tests

```bash
npm test
```
