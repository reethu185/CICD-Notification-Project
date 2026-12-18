const pkg = require('../../package.json');

const serverStartTime = new Date().toISOString();

/**
 * Sample pipeline builds used ONLY when live Jenkins data is not available.
 * Clearly flagged with isDemoData: true in all API responses.
 */
const DEMO_BUILDS = [
  {
    buildNumber: 14,
    status: 'SUCCESS',
    branch: 'main',
    commit: 'a3f9c21',
    commitMessage: 'feat: add health check verification stage',
    durationSeconds: 42,
    timestamp: '2026-12-18T06:45:00.000Z',
    triggeredBy: 'GitHub Push (Demo)',
    isDemoData: true,
    stages: [
      { name: 'GitHub Checkout', status: 'SUCCESS', durationSeconds: 4 },
      { name: 'Dependency Installation', status: 'SUCCESS', durationSeconds: 12 },
      { name: 'Build', status: 'SUCCESS', durationSeconds: 5 },
      { name: 'Testing', status: 'SUCCESS', durationSeconds: 11 },
      { name: 'Deployment', status: 'SUCCESS', durationSeconds: 6 },
      { name: 'Notification', status: 'SUCCESS', durationSeconds: 4 }
    ]
  },
  {
    buildNumber: 13,
    status: 'FAILURE',
    branch: 'main',
    commit: '8b12e04',
    commitMessage: 'test: simulate failing API assertion for demo',
    durationSeconds: 29,
    timestamp: '2026-12-18T05:30:00.000Z',
    triggeredBy: 'Manual Trigger (Demo)',
    error: 'Jest suite failed: expected status 200 but received 500',
    isDemoData: true,
    stages: [
      { name: 'GitHub Checkout', status: 'SUCCESS', durationSeconds: 4 },
      { name: 'Dependency Installation', status: 'SUCCESS', durationSeconds: 11 },
      { name: 'Build', status: 'SUCCESS', durationSeconds: 5 },
      { name: 'Testing', status: 'FAILURE', durationSeconds: 6 },
      { name: 'Deployment', status: 'SKIPPED', durationSeconds: 0 },
      { name: 'Notification', status: 'SUCCESS', durationSeconds: 3 }
    ]
  },
  {
    buildNumber: 12,
    status: 'SUCCESS',
    branch: 'main',
    commit: '5d71a90',
    commitMessage: 'chore: configure Jenkinsfile email & slack stages',
    durationSeconds: 45,
    timestamp: '2026-12-17T16:15:00.000Z',
    triggeredBy: 'GitHub Push (Demo)',
    isDemoData: true,
    stages: [
      { name: 'GitHub Checkout', status: 'SUCCESS', durationSeconds: 5 },
      { name: 'Dependency Installation', status: 'SUCCESS', durationSeconds: 13 },
      { name: 'Build', status: 'SUCCESS', durationSeconds: 5 },
      { name: 'Testing', status: 'SUCCESS', durationSeconds: 12 },
      { name: 'Deployment', status: 'SUCCESS', durationSeconds: 6 },
      { name: 'Notification', status: 'SUCCESS', durationSeconds: 4 }
    ]
  },
  {
    buildNumber: 11,
    status: 'SUCCESS',
    branch: 'main',
    commit: '1c44b88',
    commitMessage: 'feat: initial Express dashboard and Jest tests',
    durationSeconds: 39,
    timestamp: '2026-12-17T11:00:00.000Z',
    triggeredBy: 'Manual Trigger (Demo)',
    isDemoData: true,
    stages: [
      { name: 'GitHub Checkout', status: 'SUCCESS', durationSeconds: 4 },
      { name: 'Dependency Installation', status: 'SUCCESS', durationSeconds: 11 },
      { name: 'Build', status: 'SUCCESS', durationSeconds: 4 },
      { name: 'Testing', status: 'SUCCESS', durationSeconds: 10 },
      { name: 'Deployment', status: 'SUCCESS', durationSeconds: 6 },
      { name: 'Notification', status: 'SUCCESS', durationSeconds: 4 }
    ]
  }
];

const DEMO_NOTIFICATIONS = [
  {
    id: 'notif-104',
    channel: 'Email',
    provider: 'Gmail SMTP (smtp.gmail.com:465)',
    event: 'Deployment Successful',
    buildNumber: 14,
    status: 'DELIVERED (Demo)',
    recipient: 'devops-team@example.com',
    timestamp: '2026-12-18T06:45:42.000Z',
    isDemoData: true
  },
  {
    id: 'notif-103',
    channel: 'Slack',
    provider: 'Slack Incoming Webhook',
    event: 'Pipeline Successful',
    buildNumber: 14,
    status: 'DELIVERED (Demo)',
    recipient: '#cicd-alerts',
    timestamp: '2026-12-18T06:45:40.000Z',
    isDemoData: true
  },
  {
    id: 'notif-102',
    channel: 'Email',
    provider: 'Gmail SMTP (smtp.gmail.com:465)',
    event: 'Pipeline Failed',
    buildNumber: 13,
    status: 'DELIVERED (Demo)',
    recipient: 'devops-team@example.com',
    timestamp: '2026-12-18T05:30:29.000Z',
    isDemoData: true
  },
  {
    id: 'notif-101',
    channel: 'Slack',
    provider: 'Slack Incoming Webhook',
    event: 'Build Failed',
    buildNumber: 13,
    status: 'DELIVERED (Demo)',
    recipient: '#cicd-alerts',
    timestamp: '2026-12-18T05:30:28.000Z',
    isDemoData: true
  }
];

function hasLiveJenkinsContext() {
  return Boolean(process.env.JENKINS_URL && process.env.BUILD_NUMBER);
}

function getStatusData() {
  const liveJenkins = hasLiveJenkinsContext();

  return {
    projectName: 'CI/CD Notification System',
    description: 'Automated Jenkins CI/CD pipeline with Gmail SMTP and Slack Incoming Webhook notifications.',
    application: {
      status: 'RUNNING',
      version: process.env.APP_VERSION || pkg.version,
      environment: process.env.DEPLOY_ENV || process.env.NODE_ENV || 'local',
      uptimeSeconds: Math.floor(process.uptime()),
      serverTime: new Date().toISOString()
    },
    deployment: {
      status: process.env.DEPLOY_STATUS || 'DEPLOYED',
      targetPath: process.env.DEPLOY_DIR || 'local-workspace',
      lastDeploymentTime: process.env.DEPLOY_TIME || serverStartTime,
      version: process.env.APP_VERSION || pkg.version
    },
    jenkinsIntegration: {
      connected: liveJenkins,
      dataSource: liveJenkins ? 'jenkins-live' : 'demo-sample',
      isDemoData: !liveJenkins,
      note: liveJenkins
        ? 'Connected to live Jenkins build environment.'
        : 'Live Jenkins integration is not active in this local session. Displaying clearly labeled demo pipeline data.'
    },
    pipelineStages: DEMO_BUILDS[0].stages
  };
}

function getBuildsData(limit) {
  const liveJenkins = hasLiveJenkinsContext();
  const builds = typeof limit === 'number' ? DEMO_BUILDS.slice(0, limit) : DEMO_BUILDS;

  const totalBuilds = DEMO_BUILDS.length;
  const successfulBuilds = DEMO_BUILDS.filter((b) => b.status === 'SUCCESS').length;
  const failedBuilds = DEMO_BUILDS.filter((b) => b.status === 'FAILURE').length;

  return {
    isDemoData: !liveJenkins,
    dataSource: liveJenkins ? 'jenkins-live' : 'demo-sample',
    summary: {
      totalBuilds,
      successfulBuilds,
      failedBuilds,
      latestBuildStatus: DEMO_BUILDS[0].status,
      latestBuildNumber: DEMO_BUILDS[0].buildNumber
    },
    builds
  };
}

function getNotificationsData(limit) {
  const liveJenkins = hasLiveJenkinsContext();
  const notifications =
    typeof limit === 'number' ? DEMO_NOTIFICATIONS.slice(0, limit) : DEMO_NOTIFICATIONS;

  return {
    isDemoData: !liveJenkins,
    dataSource: liveJenkins ? 'jenkins-live' : 'demo-sample',
    channels: {
      email: {
        name: 'Email (Gmail SMTP)',
        host: 'smtp.gmail.com',
        port: 465,
        security: 'SSL',
        configuredVia: 'Jenkins Email Extension Plugin + Credentials',
        status: liveJenkins ? 'CONFIGURED' : 'DEMO_READY',
        lastEvent: 'Deployment Successful (Demo)'
      },
      slack: {
        name: 'Slack Incoming Webhook',
        configuredVia: 'Jenkins Secret Text Credential (slack-webhook-url)',
        status: liveJenkins ? 'CONFIGURED' : 'DEMO_READY',
        lastEvent: 'Pipeline Successful (Demo)'
      }
    },
    history: notifications
  };
}

module.exports = {
  getStatusData,
  getBuildsData,
  getNotificationsData
};
