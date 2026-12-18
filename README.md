# CI/CD Pipeline with Automated Email and Slack Notifications

A complete, beginner-friendly DevOps project featuring a **Node.js + Express** backend, a responsive **DevOps Monitoring Dashboard**, **Jest + Supertest** automated tests, and a Windows-compatible **Jenkins Declarative Pipeline** with automated **Gmail SMTP Email** and **Slack Incoming Webhook** notifications.

---

## 1. Project Objectives

1. Developer pushes source code to **GitHub**.
2. **Jenkins** checks out the latest source code.
3. Jenkins installs dependencies (`npm ci` when `package-lock.json` exists).
4. Jenkins validates and builds the application.
5. Jenkins runs automated **Jest + Supertest** tests and publishes JUnit reports.
6. Jenkins deploys the application to a safe, configurable local directory.
7. Jenkins verifies the deployed application via `GET /health`.
8. Jenkins sends **Email** (Gmail SMTP) and **Slack** notifications on pipeline start, success, and failure.

---

## 2. Architecture Diagram

```mermaid
flowchart LR
    Dev["Developer"] -->|git push| GH["GitHub Repository"]
    GH -->|Checkout / Webhook| JK["Jenkins Declarative Pipeline"]
    JK -->|npm ci & build| Build["Build & Validation"]
    Build -->|npm run test:ci| Test["Jest + Supertest"]
    Test -->|scripts/deploy.js| Deploy["Local Deployment"]
    Deploy -->|GET /health| Verify["Health Verification"]
    JK -->|Email Extension SSL:465| Email["Gmail SMTP"]
    JK -->|Secret Text Webhook| Slack["Slack Channel"]
```

---

## 3. Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Testing:** Jest, Supertest, `jest-junit`
- **Version Control:** Git & GitHub
- **CI/CD:** Jenkins Declarative Pipeline (Windows-compatible)
- **Notifications:** Jenkins Email Extension Plugin (Gmail SMTP) & Slack Incoming Webhook

---

## 4. Project Folder Structure

```text
CICD-Notification-Project/
├── app.js                     # Express server & middleware
├── package.json               # Dependencies and npm scripts
├── package-lock.json          # Locked dependency tree for npm ci
├── Jenkinsfile                # Declarative CI/CD pipeline (Windows compatible)
├── README.md                  # Project documentation
├── .gitignore                 # Excludes node_modules, secrets, reports, deployed-app
├── src/
│   ├── data/
│   │   └── pipelineData.js    # Status, builds & notification data (demo-flagged locally)
│   └── routes/
│       └── api.js             # /api/status, /api/builds, /api/notifications
├── public/
│   ├── index.html             # Responsive DevOps dashboard
│   ├── style.css              # Modern dark-theme dashboard styling
│   └── script.js              # Live API polling and UI rendering
├── scripts/
│   ├── build.js               # Validates project structure & app module loading
│   ├── deploy.js              # Safe local deployment to configurable directory
│   └── verify-deploy.js       # Starts deployed app & verifies GET /health
├── tests/
│   └── app.test.js            # Automated Jest + Supertest API & UI tests
└── docs/
    └── setup-guide.md         # Step-by-step Windows Jenkins, Email & Slack guide
```

---

## 5. Installation & Local Execution

1. **Install dependencies:**
   ```powershell
   npm install
   ```

2. **Start the application:**
   ```powershell
   npm start
   ```

3. **Open the dashboard in your browser:**
   - Dashboard: `http://localhost:3000`
   - Health Endpoint: `http://localhost:3000/health`
   - API Status: `http://localhost:3000/api/status`
   - API Builds: `http://localhost:3000/api/builds`
   - API Notifications: `http://localhost:3000/api/notifications`

> **Note:** When running locally without live Jenkins environment variables (`JENKINS_URL`, `BUILD_NUMBER`), the dashboard clearly displays a **Demo Data Mode** banner and flags sample build/notification records as demo data.

---

## 6. Running Automated Tests

Run the test suite locally:
```powershell
npm test
```

Run with JUnit XML output (used by Jenkins):
```powershell
npm run test:ci
```

---

## 7. GitHub, Jenkins, Email & Slack Configuration

See the detailed step-by-step beginner guide in [docs/setup-guide.md](docs/setup-guide.md) for:
- Installing and starting Jenkins on Windows (`http://localhost:8080`)
- Installing required Jenkins plugins (`NodeJS`, `Email Extension Plugin`, `JUnit`)
- Configuring Git and `NodeJS-20` in Jenkins Tools
- Pushing to GitHub and setting up webhooks
- Creating a Gmail App Password and configuring `smtp.gmail.com:465` (SSL)
- Storing the Slack Incoming Webhook URL as Jenkins Secret Text (`slack-webhook-url`)

---

## 8. Demonstrating Success and Failure Scenarios

### Successful Pipeline Scenario
1. Keep all tests in `tests/app.test.js` passing.
2. Push to GitHub and click **Build Now** (or **Build with Parameters**) in Jenkins.
3. Jenkins runs Checkout -> Install -> Build -> Test -> Deploy -> Verify Deployment.
4. Both **Email** and **Slack** receive **SUCCESS** notifications.

### Failure Pipeline Scenario
1. Open `tests/app.test.js` and temporarily change a test assertion (for example, change `expect(res.statusCode).toBe(200)` to `expect(res.statusCode).toBe(500)` on `/health`).
2. Commit and push the change to GitHub (or run Jenkins build):
   ```powershell
   git add tests/app.test.js
   git commit -m "demo: trigger intentional test failure"
   git push
   ```
3. Jenkins fails at the **Test** stage, skips **Deploy**, marks the build as **FAILURE**, and sends **FAILURE** alerts to Email and Slack.
4. **Restore passing tests afterwards:**
   Revert `expect(res.statusCode).toBe(500)` back to `200`, then commit and push:
   ```powershell
   git add tests/app.test.js
   git commit -m "fix: restore passing health test"
   git push
   ```

---

## 9. Future Enhancements

- Persist live Jenkins build & notification history in a database (e.g., SQLite or PostgreSQL) via webhook callbacks from Jenkins to the Express API.
- Add Docker containerization (`Dockerfile`) and container registry deployment stages.
- Add multi-branch pipeline support for `develop` and `production` environments.
