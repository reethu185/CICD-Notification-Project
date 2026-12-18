async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`);
  }
  return response.json();
}

function formatTimestamp(isoString) {
  if (!isoString) return '--';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString();
}

function renderStatusPill(healthy) {
  const dot = document.getElementById('app-status-dot');
  const text = document.getElementById('app-status-text');
  dot.className = `dot ${healthy ? 'dot-healthy' : 'dot-error'}`;
  text.textContent = healthy ? 'System Healthy' : 'Service Degraded';
}

function renderPipelineStages(stages) {
  const container = document.getElementById('pipeline-flow');
  container.innerHTML = '';

  stages.forEach((stage, index) => {
    const isSuccess = stage.status === 'SUCCESS';
    const card = document.createElement('div');
    card.className = `stage-box ${isSuccess ? 'stage-success' : 'stage-failure'}`;

    card.innerHTML = `
      <span class="stage-step">Stage ${index + 1}</span>
      <span class="stage-name">${stage.name}</span>
      <span class="badge ${isSuccess ? 'badge-success' : 'badge-danger'}">${stage.status}</span>
      <span class="stage-meta">${stage.durationSeconds}s</span>
    `;
    container.appendChild(card);
  });
}

function renderBuilds(buildsData) {
  const { summary, builds, isDemoData } = buildsData;

  document.getElementById('stat-total').textContent = summary.totalBuilds;
  document.getElementById('stat-success').textContent = summary.successfulBuilds;
  document.getElementById('stat-failed').textContent = summary.failedBuilds;

  const latestEl = document.getElementById('stat-latest');
  latestEl.textContent = summary.latestBuildStatus;
  latestEl.className = `stat-value ${
    summary.latestBuildStatus === 'SUCCESS' ? 'text-success' : 'text-danger'
  }`;

  document.getElementById('stat-latest-num').textContent = `Build #${summary.latestBuildNumber}`;
  document.getElementById('stat-source').textContent = isDemoData ? 'Demo Sample Data' : 'Live Jenkins';

  const tbody = document.getElementById('builds-table-body');
  tbody.innerHTML = '';

  builds.forEach((build) => {
    const row = document.createElement('tr');
    const badgeClass = build.status === 'SUCCESS' ? 'badge-success' : 'badge-danger';
    row.innerHTML = `
      <td><strong>#${build.buildNumber}</strong></td>
      <td><code>${build.branch}</code> &bull; <code>${build.commit}</code></td>
      <td>${build.commitMessage}</td>
      <td>${build.durationSeconds}s</td>
      <td><span class="badge ${badgeClass}">${build.status}</span></td>
    `;
    tbody.appendChild(row);
  });
}

function renderNotifications(notifData) {
  document.getElementById('email-status').textContent = notifData.channels.email.status;
  document.getElementById('slack-status').textContent = notifData.channels.slack.status;

  const tbody = document.getElementById('notification-table-body');
  tbody.innerHTML = '';

  notifData.history.forEach((item) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${item.channel}</strong></td>
      <td>${item.event}</td>
      <td>#${item.buildNumber}</td>
      <td><span class="badge badge-info">${item.status}</span></td>
    `;
    tbody.appendChild(row);
  });
}

async function loadDashboard() {
  try {
    const [health, status, builds, notifications] = await Promise.all([
      fetchJson('/health'),
      fetchJson('/api/status'),
      fetchJson('/api/builds'),
      fetchJson('/api/notifications')
    ]);

    renderStatusPill(health.status === 'healthy');

    // Demo banner visibility
    const demoBanner = document.getElementById('demo-banner');
    demoBanner.hidden = !status.jenkinsIntegration.isDemoData;

    // Pipeline
    renderPipelineStages(status.pipelineStages);
    document.getElementById('pipeline-badge').textContent = status.jenkinsIntegration.isDemoData
      ? 'Sample Pipeline'
      : 'Live Jenkins';

    // Deployment info
    document.getElementById('deploy-version').textContent = `v${status.deployment.version}`;
    document.getElementById('deploy-status').textContent = status.deployment.status;
    document.getElementById('deploy-status-badge').textContent = status.deployment.status;
    document.getElementById('deploy-env').textContent = status.application.environment;
    document.getElementById('deploy-time').textContent = formatTimestamp(
      status.deployment.lastDeploymentTime
    );

    // Health info
    document.getElementById('health-badge').textContent = health.status.toUpperCase();
    document.getElementById('api-health-status').textContent = health.status.toUpperCase();
    document.getElementById('server-status').textContent = status.application.status;
    document.getElementById('server-uptime').textContent = `${health.uptimeSeconds}s`;
    document.getElementById('health-checked').textContent = formatTimestamp(health.timestamp);

    renderBuilds(builds);
    renderNotifications(notifications);
  } catch (err) {
    console.error('Dashboard load error:', err);
    renderStatusPill(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  document.getElementById('refresh-btn').addEventListener('click', loadDashboard);
});
