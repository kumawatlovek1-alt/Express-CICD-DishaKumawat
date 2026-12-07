pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    environment {
        APP_DIR      = '/var/www/express-frontend'
        PM2_APP_NAME = 'express-frontend'
        PORT         = '3000'
        BACKEND_URL  = 'http://127.0.0.1:5000'
        HEALTH_URL   = 'http://127.0.0.1:3000/health'
    }

    stages {
        stage('Checkout Source Code') {
            steps {
                echo 'Checking out Express frontend source code from GitHub...'
                checkout scm
            }
        }

        stage('Install npm Dependencies') {
            steps {
                echo 'Installing npm dependencies in Jenkins workspace...'
                sh '''
                    node -v
                    npm -v
                    npm ci || npm install
                '''
            }
        }

        stage('Run Automated Tests') {
            steps {
                echo 'Running automated Express unit tests...'
                sh 'npm test'
            }
        }

        stage('Deploy Application') {
            steps {
                echo "Deploying Express application to ${APP_DIR}..."
                sh '''
                    mkdir -p ${APP_DIR}
                    cp server.js package.json package-lock.json test.js ${APP_DIR}/
                    cat > ${APP_DIR}/.env <<EOF
PORT=${PORT}
BACKEND_URL=${BACKEND_URL}
APP_VERSION=1.0.0
EOF
                    cd ${APP_DIR}
                    npm ci --omit=dev || npm install --omit=dev
                '''
            }
        }

        stage('Restart Express Application') {
            steps {
                echo "Restarting Express application (${PM2_APP_NAME}) with PM2..."
                sh '''
                    cd ${APP_DIR}
                    if pm2 describe ${PM2_APP_NAME} > /dev/null 2>&1; then
                        pm2 reload ${PM2_APP_NAME} --update-env
                    else
                        pm2 start server.js --name ${PM2_APP_NAME}
                    fi
                    pm2 save
                '''
            }
        }

        stage('Verify Health') {
            steps {
                echo "Verifying Express health endpoint at ${HEALTH_URL}..."
                sh '''
                    for i in 1 2 3 4 5; do
                        if curl -fsS ${HEALTH_URL} | grep -q '"healthy"'; then
                            echo "Express health check passed on attempt $i!"
                            curl -s ${HEALTH_URL}
                            exit 0
                        fi
                        echo "Waiting for Express service to become ready (attempt $i)..."
                        sleep 2
                    done
                    echo "ERROR: Express health check failed after 5 attempts."
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Express Frontend pipeline completed and deployed cleanly!'
        }
        failure {
            echo 'FAILURE: Express Frontend pipeline failed. Check console logs above.'
        }
    }
}
