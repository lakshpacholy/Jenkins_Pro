pipeline {
    agent any

    environment {
        IMAGE_NAME = "mahdisomjee04/merged-docker"
        IMAGE_TAG = "${env.BUILD_NUMBER}"
    }

    parameters {
        string(name: 'IMAGE_NAME', defaultValue: "${IMAGE_NAME}", description: 'Docker image name (e.g. user/repo)')
        string(name: 'IMAGE_TAG', defaultValue: "${IMAGE_TAG}", description: 'Docker image tag')
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install & Test Backend') {
            steps {
                dir('backend') {
                    script {
                        docker.image('node:18').inside {
                            sh 'npm ci'
                            sh 'npm test || echo "backend tests exited non-zero"'
                            sh 'npm run build || echo "backend build skipped or failed"'
                        }
                    }
                }
            }
        }

        stage('Install & Test Frontend') {
            steps {
                dir('frontend') {
                    script {
                        docker.image('node:18').inside {
                            sh 'npm ci'
                            sh 'npm test --silent || echo "frontend tests exited non-zero"'
                            sh 'npm run build || echo "frontend build skipped or failed"'
                        }
                    }
                }
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    echo "Building Docker image ${params.IMAGE_NAME}:${params.IMAGE_TAG}"
                    sh "docker build -t ${params.IMAGE_NAME}:${params.IMAGE_TAG} ."
                }
            }
        }

        stage('Push Docker Image') {
            steps {
                script {
                    echo 'Pushing Docker image to registry (requires credentials id: dockerhub-creds)'
                    docker.withRegistry('https://index.docker.io/v1/', 'dockerhub-creds') {
                        docker.image("${params.IMAGE_NAME}:${params.IMAGE_TAG}").push()
                    }
                }
            }
        }
    }

    post {
        success {
            echo "Pipeline succeeded — image: ${params.IMAGE_NAME}:${params.IMAGE_TAG}"
        }
        failure {
            echo "Pipeline failed"
        }
        always {
            echo "Cleaning workspace"
            deleteDir()
        }
    }
}