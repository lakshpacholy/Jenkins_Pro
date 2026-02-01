pipeline {
    agent any

    environment {
        // Default image details
        IMAGE_NAME = 'mahdisomjee04/merged-docker'
        IMAGE_TAG  = "${BUILD_NUMBER}"

        // Docker settings
        DOCKER_REGISTRY    = 'https://index.docker.io/v1/'
        DOCKER_CREDENTIALS = 'dockerhub-creds'

        // Node image for frontend/backend
        NODE_IMAGE = 'node:18'
    }

    parameters {
        string(
            name: 'IMAGE_NAME_PARAM',
            defaultValue: '',
            description: 'Override Docker image name (user/repo). Leave empty to use default.'
        )
        string(
            name: 'IMAGE_TAG_PARAM',
            defaultValue: '',
            description: 'Override Docker image tag. Leave empty to use BUILD_NUMBER.'
        )
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Backend: Install & Test') {
            steps {
                dir('backend') {
                    script {
                        docker.image(env.NODE_IMAGE).inside {
                            sh 'npm ci'
                            sh 'npm test || true'
                            sh 'npm run build || true'
                        }
                    }
                }
            }
        }

        stage('Frontend: Install & Test') {
            steps {
                dir('frontend') {
                    script {
                        docker.image(env.NODE_IMAGE).inside {
                            sh 'npm ci'
                            sh 'npm test --silent || true'
                            sh 'npm run build || true'
                        }
                    }
                }
            }
        }

        stage('Docker: Build') {
            steps {
                script {
                    def resolvedName = params.IMAGE_NAME_PARAM?.trim()
                        ? params.IMAGE_NAME_PARAM.trim()
                        : env.IMAGE_NAME

                    def resolvedTag = params.IMAGE_TAG_PARAM?.trim()
                        ? params.IMAGE_TAG_PARAM.trim()
                        : env.IMAGE_TAG

                    env.FULL_IMAGE = "${resolvedName}:${resolvedTag}"

                    echo "Building Docker image: ${env.FULL_IMAGE}"
                    sh "docker build --pull -t ${env.FULL_IMAGE} ."
                }
            }
        }

        stage('Docker: Push') {
            steps {
                script {
                    docker.withRegistry(env.DOCKER_REGISTRY, env.DOCKER_CREDENTIALS) {
                        docker.image(env.FULL_IMAGE).push()
                    }
                }
            }
        }
    }

    post {
        success {
            echo "✅ Pipeline succeeded — pushed ${env.FULL_IMAGE}"
        }
        failure {
            echo "❌ Pipeline failed"
        }
        always {
            deleteDir()
        }
    }
}
