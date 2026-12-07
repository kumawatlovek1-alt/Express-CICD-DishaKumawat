# Express Frontend – Jenkins CI/CD

Node.js Express frontend application deployed using Jenkins and Docker.

## Application Details

- Repository: Express-CICD-DishaKumawat
- Host Port: 3001
- Container Port: 3000
- Docker Image: dishakumawat/express-frontend
- Docker Container: ci-express-frontend

## Endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/` | Displays frontend dashboard |
| GET | `/health` | Returns application health |
| GET | `/api/status` | Checks Flask backend connectivity |

## Environment Variables

- `PORT=3000`
- `BACKEND_URL=http://flask-backend:5000`
- `APP_VERSION` – Application version

## Run Locally

```bash
npm install
npm test
npm start
```

## Docker Deployment

```bash
docker build -t dishakumawat/express-frontend:latest .
docker run -d --name ci-express-frontend -p 3001:3000 dishakumawat/express-frontend:latest
```

## Jenkins CI/CD Stages

1. Checkout source code from GitHub
2. Install npm dependencies
3. Run automated tests
4. Build Docker image
5. Prepare Docker network
6. Deploy Express container
7. Verify application health

## Verification

Application: http://localhost:3001

Health check: http://localhost:3001/health

Backend integration: http://localhost:3001/api/status

Automated test result: 3 passed, 0 failed.

Deployment was tested locally using Jenkins and Docker Desktop.
