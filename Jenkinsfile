
pipeline {
    agent any

    environment {
        IMAGE_NAME = 'dishakumawat/express-frontend'
        CONTAINER_NAME = 'ci-express-frontend'
        NETWORK_NAME = 'jenkins-cicd-net'
    }

    stages {
        stage('Checkout Source Code') {
            steps {
                echo 'Checking out Express frontend from GitHub...'
                checkout scm
            }
        }

        stage('Install npm Dependencies') {
            steps {
                sh '''
                    node -v
                    npm -v
                    npm ci
                '''
            }
        }

        stage('Run Automated Tests') {
            steps {
                echo 'Running Express automated tests...'
                sh 'npm test'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building Express Docker image...'
                sh '''
                    docker build \
                      -t ${IMAGE_NAME}:${BUILD_NUMBER} \
                      -t ${IMAGE_NAME}:latest .
                '''
            }
        }

        stage('Prepare Docker Network') {
            steps {
                sh '''
                    docker network inspect ${NETWORK_NAME} >/dev/null 2>&1 || \
                    docker network create ${NETWORK_NAME}
                '''
            }
        }

        stage('Deploy Express Container') {
            steps {
                echo 'Deploying Express frontend using Docker...'
                sh '''
                    docker rm -f ${CONTAINER_NAME} || true

                    docker run -d \
                      --name ${CONTAINER_NAME} \
                      --network ${NETWORK_NAME} \
                      -p 3001:3000 \
                      -e PORT=3000 \
                      -e BACKEND_URL=http://flask-backend:5000 \
                      -e APP_VERSION=${BUILD_NUMBER} \
                      ${IMAGE_NAME}:${BUILD_NUMBER}
                '''
            }
        }

        stage('Verify Application Health') {
            steps {
                echo 'Checking Express health endpoint...'
                sh '''
                    for i in 1 2 3 4 5 6 7 8 9 10; do
                        if docker exec ${CONTAINER_NAME} node -e "fetch('http://127.0.0.1:3000/health').then(async r => { console.log(await r.text()); if (!r.ok) process.exit(1); }).catch(e => { console.error(e); process.exit(1); })"; then
                            echo "Express health check passed!"
                            exit 0
                        fi

                        echo "Waiting for Express application... Attempt $i"
                        sleep 2
                    done

                    echo "ERROR: Express health check failed!"
                    docker logs ${CONTAINER_NAME}
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Express CI/CD pipeline completed!'
            echo 'Application URL: http://localhost:3001'
        }

        failure {
            echo 'FAILURE: Express CI/CD pipeline failed. Check console output.'
        }

        always {
            echo 'Express pipeline completed.'
        }
    }
}
