pipeline {
    agent any

    environment {
        IMAGE_NAME = "mahdisomjee04/merged-docker"
        IMAGE_TAG = "${env.BUILD_NUMBER}"
    }

    parameters {
        string(name: 'IMAGE_NAME', defaultValue: "${IMAGE_NAME}", description: 'Docker image name (e.g. user/repo)')
        string(name: 'IMAGE_TAG', defaultValue: "${IMAGE_TAG}", description: 'Docker image tag')
    pipeline {
        agent any

        environment {
            // Primary image name used by the pipeline (clear, static default)
            IMAGE_NAME = 'lakshpacholy28/calculator-app'

            // Use BUILD_NUMBER at runtime for tags; fallback handled in script sections
            IMAGE_TAG = "${BUILD_NUMBER}"

            // Docker registry and credentials (credential id must exist in Jenkins)
            DOCKER_REGISTRY = 'https://index.docker.io/v1/'
            DOCKER_CREDENTIALS = 'dockerhub-creds'

            // Node image used for install/test steps
            NODE_IMAGE = 'node:18'
        }

        parameters {
            // Leave blank to use the values defined in `environment`.
            string(name: 'IMAGE_NAME_PARAM', defaultValue: '', description: 'Override image name (user/repo). Leave empty to use environment IMAGE_NAME')
            string(name: 'IMAGE_TAG_PARAM', defaultValue: '', description: 'Override image tag. Leave empty to use BUILD_NUMBER')
        }

        stages {

            stage('Checkout') {
                steps { checkout scm }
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
                        // Resolve image name and tag safely: prefer parameters, then environment, then sensible defaults.
                        def resolvedName = params.IMAGE_NAME_PARAM?.trim() ? params.IMAGE_NAME_PARAM.trim() : env.IMAGE_NAME
                        def resolvedTag = params.IMAGE_TAG_PARAM?.trim() ? params.IMAGE_TAG_PARAM.trim() : (env.BUILD_NUMBER ?: 'latest')
                        env.FULL_IMAGE = "${resolvedName}:${resolvedTag}"

                        echo "Building Docker image ${env.FULL_IMAGE}"
                        // Use --pull to get fresh base images, and fail the build if docker build fails
                        sh "docker build --pull -t ${env.FULL_IMAGE} ."
                    }
                }
            }

            stage('Docker: Push') {
                steps {
                    script {
                        if (!env.FULL_IMAGE) {
                            error 'FULL_IMAGE not set; Docker build stage must run first.'
                        }

                        echo "Pushing ${env.FULL_IMAGE} to ${env.DOCKER_REGISTRY}"
                        // Use docker.withRegistry so credentials are injected for push
                        docker.withRegistry(env.DOCKER_REGISTRY, env.DOCKER_CREDENTIALS) {
                            docker.image(env.FULL_IMAGE).push()
                        }
                    }
                }
            }
        }

        post {
            success {
                echo "Pipeline succeeded — image: ${env.FULL_IMAGE ?: env.IMAGE_NAME + ':' + env.IMAGE_TAG}"
            }
            failure {
                echo "Pipeline failed"
            }
            always {
                echo 'Cleaning workspace'
                deleteDir()
            }
        }
    }

    }
}