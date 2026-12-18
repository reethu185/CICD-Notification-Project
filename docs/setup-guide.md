# Jenkins, GitHub, Email & Slack Setup Guide (Windows)

This step-by-step guide is written for beginners setting up the **CI/CD Notification System** on a Windows machine.

---

## 1. Prerequisites

Ensure the following are installed on your Windows machine:
- **Node.js (v18 or v20+)** — [https://nodejs.org](https://nodejs.org)
- **Git for Windows** — [https://git-scm.com/download/win](https://git-scm.com/download/win)
- **Java 17 or Java 21 (JDK)** — Required by Jenkins (e.g., Eclipse Temurin JDK 17/21).

---

## 2. Installing & Starting Jenkins on Windows

1. Download the **Jenkins Windows Installer (`.msi`)** from [https://www.jenkins.io/download/](https://www.jenkins.io/download/).
2. Run the `.msi` installer:
   - Choose **Install service as LocalSystem** (or a dedicated local account).
   - Keep the default port **8080**.
   - Select your Java JDK folder when prompted.
3. Once installed, Jenkins starts automatically as a Windows Service.
4. Open your browser and go to: `http://localhost:8080`
5. Retrieve the initial admin password from:
   `C:\ProgramData\Jenkins\.jenkins\secrets\initialAdminPassword`
6. Paste the password, choose **Install suggested plugins**, and create your admin user.

---

## 3. Installing Required Jenkins Plugins

1. In Jenkins, go to **Manage Jenkins** -> **Plugins** -> **Available plugins**.
2. Search for and install:
   - **NodeJS** (provides Node.js tool management in pipelines)
   - **Email Extension Plugin** (`email-ext`, for Gmail SMTP notifications)
   - **Pipeline** (usually installed with suggested plugins)
   - **Git** (usually installed with suggested plugins)
   - **JUnit** (publishes `reports/junit.xml` test results)
3. Check **Restart Jenkins when installation is complete and no jobs are running**.

---

## 4. Configuring Git and Node.js in Jenkins

### Configure Git
1. Go to **Manage Jenkins** -> **Tools**.
2. Scroll to **Git installations**.
3. Set **Name** to `Default` and **Path to Git executable** to `git.exe` (or `C:\Program Files\Git\bin\git.exe`).
4. Click **Save**.

### Configure Node.js
1. In **Manage Jenkins** -> **Tools**, scroll to **NodeJS installations**.
2. Click **Add NodeJS**.
3. Set **Name** to `NodeJS-20` (must match `tools { nodejs 'NodeJS-20' }` in `Jenkinsfile`).
4. Check **Install automatically** and select **NodeJS 20.x** (or point to your local Node.js installation directory).
5. Click **Save**.

---

## 5. GitHub Integration

### Push Your Code to GitHub
1. Create a new repository on GitHub (e.g., `cicd-notification-system`).
2. Run these commands in your project folder (`d:\CICD-Notification-Project`):
   ```powershell
   git init
   git add .
   git commit -m "Initial commit: CI/CD Notification System"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/cicd-notification-system.git
   git push -u origin main
   ```

### Private Repository Credentials (Optional)
If your GitHub repository is private:
1. On GitHub, create a **Personal Access Token (classic)** with `repo` scope.
2. In Jenkins: **Manage Jenkins** -> **Credentials** -> **System** -> **Global credentials** -> **Add Credentials**.
3. Kind: **Username with password**
   - **Username**: Your GitHub username
   - **Password**: Your GitHub Personal Access Token
   - **ID**: `github-credentials`

### GitHub Webhooks (Automatic Builds)
- **Manual execution** works immediately on `localhost:8080` by clicking **Build Now**.
- **Automatic webhooks** require GitHub to reach your Jenkins URL. If Jenkins is on `localhost:8080`, expose it temporarily with a tunnel (e.g., ngrok) or host Jenkins on a public server:
  1. In GitHub repo: **Settings** -> **Webhooks** -> **Add webhook**.
  2. **Payload URL**: `http://<YOUR_PUBLIC_JENKINS_URL>/github-webhook/`
  3. **Content type**: `application/json`
  4. Select **Just the push event** -> **Add webhook**.
  5. In your Jenkins Pipeline job configuration, check **GitHub hook trigger for GITScm polling**.

---

## 6. Configuring Gmail SMTP (Email Notifications)

### Step A: Create a Gmail App Password
1. Go to your Google Account: [https://myaccount.google.com/security](https://myaccount.google.com/security).
2. Enable **2-Step Verification** if not already enabled.
3. Search for **App passwords** -> Create a new app password named `Jenkins CI/CD`.
4. Copy the 16-character App Password (never commit this to Git).

### Step B: Add Gmail Credentials in Jenkins
1. Go to **Manage Jenkins** -> **Credentials** -> **System** -> **Global credentials** -> **Add Credentials**.
2. Kind: **Username with password**
   - **Username**: `your-email@gmail.com`
   - **Password**: `<16-char Gmail App Password>`
   - **ID**: `gmail-smtp-credentials`

### Step C: Configure Extended E-mail Notification
1. Go to **Manage Jenkins** -> **System**.
2. Scroll to **Extended E-mail Notification**:
   - **SMTP server**: `smtp.gmail.com`
   - **SMTP Port**: `465`
   - Click **Advanced...**:
     - **Credentials**: Select `gmail-smtp-credentials`
     - Check **Use SSL**
   - **Default Content Type**: `HTML (text/html)`
3. Click **Save**.

---

## 7. Configuring Slack Incoming Webhook

1. Go to [https://api.slack.com/apps](https://api.slack.com/apps) -> **Create New App** -> **From scratch**.
2. Name the app (e.g., `Jenkins CI/CD Bot`) and select your Slack workspace.
3. In the left sidebar, click **Incoming Webhooks** -> Toggle **On**.
4. Click **Add New Webhook to Workspace**, choose a channel (e.g., `#cicd-alerts`), and click **Allow**.
5. Copy the generated Webhook URL (`https://hooks.slack.com/services/...`).
6. In Jenkins: **Manage Jenkins** -> **Credentials** -> **System** -> **Global credentials** -> **Add Credentials**.
   - Kind: **Secret text**
   - **Secret**: Paste your Slack Webhook URL
   - **ID**: `slack-webhook-url` (must match `Jenkinsfile`)
7. Click **Save**.

---

## 8. Creating & Running the Jenkins Pipeline Job

1. On the Jenkins dashboard, click **New Item**.
2. Enter name: `CICD-Notification-Pipeline`, select **Pipeline**, and click **OK**.
3. Under **Pipeline**:
   - **Definition**: `Pipeline script from SCM`
   - **SCM**: `Git`
   - **Repository URL**: `https://github.com/<YOUR_USERNAME>/cicd-notification-system.git`
   - **Credentials**: Select `github-credentials` (if private) or `- none -` (if public)
   - **Branch Specifier**: `*/main`
   - **Script Path**: `Jenkinsfile`
4. Click **Save**.
5. Click **Build Now** (or **Build with Parameters** to customize `DEPLOY_PATH` and `EMAIL_RECIPIENTS`).
6. Click the build number (e.g., `#1`) -> **Console Output** to watch each stage live.

---

## 9. Troubleshooting Common Errors

- **`'npm' is not recognized`**: Ensure NodeJS tool `NodeJS-20` is configured in **Manage Jenkins -> Tools** and matches `Jenkinsfile`.
- **Slack notification skipped**: Verify credential ID is exact (`slack-webhook-url`) and Kind is **Secret text**.
- **Email not delivered**: Verify `smtp.gmail.com`, port `465`, **Use SSL** is checked, and you used a **Gmail App Password** (not your regular Gmail password).
- **Port 3001 already in use during Verify Deployment**: Stop any stray `node.exe` process or change `APP_PORT` in `Jenkinsfile`.
