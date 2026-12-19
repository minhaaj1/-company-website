
pipeline {
    agent none

    environment {
        DOCKERHUB_USERNAME = 'minhaj1'
        IMAGE_NAME = 'company-website'
        CONTAINER_NAME = 'company-landing-page'
        DEPLOY_IP = '32.236.235.151'
        PORT = '9090'
    }

    stages {

        stage('Checkout and Build') {
            agent {
                label 'build-node'
            }
            steps {
                echo 'Checking out GitHub repository...'
                checkout scm

                echo 'Building Docker image...'
                sh '''
                    docker build -t ${DOCKERHUB_USERNAME}/${IMAGE_NAME}:${BUILD_NUMBER} .
                '''
            }
        }

        stage('Push to Docker Hub') {
            agent {
                label 'build-node'
            }
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login \
                            -u "$DOCKER_USER" --password-stdin

                        docker push ${DOCKERHUB_USERNAME}/${IMAGE_NAME}:${BUILD_NUMBER}

                        docker logout
                    '''
                }
            }
        }

        stage('Deploy Application') {
            agent {
                label 'build-node'
            }
            steps {
                withCredentials([
                    file(credentialsId: 'deploy-key', variable: 'SSH_KEY'),
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    sh '''
                        echo "$DOCKER_PASS" | ssh -i "$SSH_KEY" \
                            -o StrictHostKeyChecking=accept-new \
                            ubuntu@${DEPLOY_IP} \
                            'docker login -u minhaj1 --password-stdin'

                        ssh -i "$SSH_KEY" \
                            -o StrictHostKeyChecking=accept-new \
                            ubuntu@${DEPLOY_IP} "
                                docker pull ${DOCKERHUB_USERNAME}/${IMAGE_NAME}:${BUILD_NUMBER} &&
                                (docker rm -f ${CONTAINER_NAME} || true) &&
                                docker run -d \
                                    --name ${CONTAINER_NAME} \
                                    -p ${PORT}:80 \
                                    --restart unless-stopped \
                                    ${DOCKERHUB_USERNAME}/${IMAGE_NAME}:${BUILD_NUMBER} &&
                                docker logout
                            "
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Application deployed successfully!'
            echo "Website: http://${DEPLOY_IP}:${PORT}"
        }

        failure {
            echo 'Pipeline failed. Check Console Output.'
        }
    }
}
