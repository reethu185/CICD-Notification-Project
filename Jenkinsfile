// Declarative Pipeline for CI/CD Notification System (Windows Jenkins Compatible)

def sendSlackNotification(String statusLabel, String colorHex, String deployStatus) {
    try {
        withCredentials([string(credentialsId: 'slack-webhook-url', variable: 'SLACK_WEBHOOK_URL')]) {
            if (!env.SLACK_WEBHOOK_URL?.trim()) {
                echo '[Slack] SLACK_WEBHOOK_URL credential is empty. Skipping Slack notification.'
                return
            }
            def timestamp = new Date().format("yyyy-MM-dd HH:mm:ss z")
            def payload = groovy.json.JsonOutput.toJson([
                attachments: [[
                    color: colorHex,
                    title: "${env.PROJECT_NAME} — Build #${env.BUILD_NUMBER} (${statusLabel})",
                    fields: [
                        [title: 'Project', value: env.PROJECT_NAME, short: true],
                        [title: 'Build Number', value: "#${env.BUILD_NUMBER}", short: true],
                        [title: 'Build Status', value: statusLabel, short: true],
                        [title: 'Deployment Status', value: deployStatus, short: true],
                        [title: 'Timestamp', value: timestamp, short: false],
                        [title: 'Jenkins Build URL', value: env.BUILD_URL ?: 'N/A', short: false]
                    ]
                ]]
            ])
            writeFile file: 'slack-payload.json', text: payload
            powershell '''
                $ErrorActionPreference = 'Stop'
                $body = Get-Content -Raw -Path 'slack-payload.json'
                Invoke-RestMethod -Uri $env:SLACK_WEBHOOK_URL -Method Post -ContentType 'application/json' -Body $body | Out-Null
            '''
            if (fileExists('slack-payload.json')) {
                bat 'del /q slack-payload.json'
            }
            echo "[Slack] Notification sent: ${statusLabel}"
        }
    } catch (Exception ex) {
        echo "[Slack] Notification skipped or failed gracefully: ${ex.getMessage()}"
    }
}

def sendEmailNotification(String statusLabel, String deployStatus, String failureDetails = '') {
    try {
        def recipients = params.EMAIL_RECIPIENTS?.trim()
        if (!recipients) {
            echo '[Email] No EMAIL_RECIPIENTS configured. Skipping email notification.'
            return
        }
        def timestamp = new Date().format("yyyy-MM-dd HH:mm:ss z")
        def failureSection = failureDetails ? "<p><strong>Failure Information:</strong> ${failureDetails}</p>" : ''
        emailext(
            to: recipients,
            subject: "[${statusLabel}] ${env.PROJECT_NAME} - Build #${env.BUILD_NUMBER}",
            mimeType: 'text/html',
            body: """
                <h2>${env.PROJECT_NAME} — CI/CD Pipeline Notification</h2>
                <ul>
                    <li><strong>Project Name:</strong> ${env.PROJECT_NAME}</li>
                    <li><strong>Build Number:</strong> #${env.BUILD_NUMBER}</li>
                    <li><strong>Build Status:</strong> ${statusLabel}</li>
                    <li><strong>Deployment Status:</strong> ${deployStatus}</li>
                    <li><strong>Build Timestamp:</strong> ${timestamp}</li>
                    <li><strong>Jenkins Build URL:</strong> <a href="${env.BUILD_URL}">${env.BUILD_URL}</a></li>
                </ul>
                ${failureSection}
            """
        )
        echo "[Email] Notification sent to ${recipients}: ${statusLabel}"
    } catch (Exception ex) {
        echo "[Email] Notification skipped or failed gracefully (check Gmail SMTP / Email Extension config): ${ex.getMessage()}"
    }
}

pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    parameters {
        string(
            name: 'DEPLOY_PATH',
            defaultValue: '',
            description: 'Optional local deployment directory. Leave blank to deploy to workspace\\deployed-app.'
        )
        string(
            name: 'EMAIL_RECIPIENTS',
            defaultValue: 'devops-team@example.com',
            description: 'Comma-separated email addresses for pipeline notifications.'
        )
    }

    environment {
        PROJECT_NAME = 'CI/CD Notification System'
        APP_PORT = '3001'
        DEPLOY_STATUS = 'PENDING'
    }

    stages {
        stage('Notify Pipeline Started') {
            steps {
                script {
                    sendSlackNotification('STARTED', '#38bdf8', 'PENDING')
                    sendEmailNotification('STARTED', 'PENDING')
                }
            }
        }

        stage('Checkout') {
            steps {
                echo '=== STAGE 1: CHECKOUT ==='
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo '=== STAGE 2: INSTALL DEPENDENCIES ==='
                bat '''
                    if exist package-lock.json (
                        echo Running npm ci...
                        call npm ci --no-audit --no-fund
                    ) else (
                        echo Running npm install...
                        call npm install --no-audit --no-fund
                    )
                '''
            }
        }

        stage('Build') {
            steps {
                echo '=== STAGE 3: BUILD ==='
                bat 'call npm run build'
            }
        }

        stage('Test') {
            steps {
                echo '=== STAGE 4: TEST ==='
                bat 'call npm run test:ci'
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'reports/junit.xml'
                }
            }
        }

        stage('Deploy') {
            steps {
                echo '=== STAGE 5: DEPLOY ==='
                script {
                    def targetDir = params.DEPLOY_PATH?.trim() ? params.DEPLOY_PATH.trim() : "${env.WORKSPACE}\\deployed-app"
                    env.RESOLVED_DEPLOY_DIR = targetDir
                    bat "node scripts/deploy.js --target \"${targetDir}\""
                    env.DEPLOY_STATUS = 'DEPLOYED'
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                echo '=== STAGE 6: VERIFY DEPLOYMENT ==='
                script {
                    bat "node scripts/verify-deploy.js \"${env.RESOLVED_DEPLOY_DIR}\""
                    env.DEPLOY_STATUS = 'VERIFIED_HEALTHY'
                }
            }
        }
    }

    post {
        success {
            script {
                echo '=== STAGE 7: NOTIFICATIONS (SUCCESS) ==='
                sendSlackNotification('SUCCESS', '#22c55e', env.DEPLOY_STATUS ?: 'DEPLOYED')
                sendEmailNotification('SUCCESS', env.DEPLOY_STATUS ?: 'DEPLOYED')
            }
        }
        failure {
            script {
                echo '=== STAGE 7: NOTIFICATIONS (FAILURE) ==='
                def failReason = "Pipeline failed during build #${env.BUILD_NUMBER}. Check console output at ${env.BUILD_URL}console"
                sendSlackNotification('FAILURE', '#ef4444', 'FAILED')
                sendEmailNotification('FAILURE', 'FAILED', failReason)
            }
        }
    }
}
