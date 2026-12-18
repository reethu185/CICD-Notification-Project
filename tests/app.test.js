const request = require('supertest');
const app = require('../app');

describe('CI/CD Notification System API & Dashboard', () => {
  test('GET / serves the frontend dashboard HTML', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.text).toContain('CI/CD Notification System');
  });

  test('GET /health returns healthy application status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('status', 'healthy');
    expect(res.body).toHaveProperty('service', 'CI/CD Notification System');
    expect(res.body).toHaveProperty('version');
    expect(res.body).toHaveProperty('timestamp');
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });

  test('GET /api/status returns valid application and pipeline status JSON', async () => {
    const res = await request(app).get('/api/status');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('projectName', 'CI/CD Notification System');
    expect(res.body).toHaveProperty('application');
    expect(res.body.application).toHaveProperty('status', 'RUNNING');
    expect(res.body).toHaveProperty('deployment');
    expect(res.body).toHaveProperty('jenkinsIntegration');
    expect(Array.isArray(res.body.pipelineStages)).toBe(true);
    expect(res.body.pipelineStages.length).toBe(6);
  });

  test('GET /api/builds returns build summary and build list', async () => {
    const res = await request(app).get('/api/builds');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('summary');
    expect(res.body.summary).toHaveProperty('totalBuilds');
    expect(res.body.summary).toHaveProperty('successfulBuilds');
    expect(res.body.summary).toHaveProperty('failedBuilds');
    expect(res.body.summary).toHaveProperty('latestBuildStatus');
    expect(Array.isArray(res.body.builds)).toBe(true);
    expect(res.body.builds.length).toBeGreaterThan(0);
  });

  test('GET /api/builds?limit=2 respects valid limit query parameter', async () => {
    const res = await request(app).get('/api/builds?limit=2');
    expect(res.statusCode).toBe(200);
    expect(res.body.builds).toHaveLength(2);
  });

  test('GET /api/builds?limit=invalid returns 400 Bad Request', async () => {
    const res = await request(app).get('/api/builds?limit=invalid');
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error', 'Bad Request');
  });

  test('GET /api/notifications returns email and slack notification data', async () => {
    const res = await request(app).get('/api/notifications');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('channels');
    expect(res.body.channels).toHaveProperty('email');
    expect(res.body.channels).toHaveProperty('slack');
    expect(Array.isArray(res.body.history)).toBe(true);
  });

  test('GET /api/unknown-endpoint returns 404 JSON error', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error', 'Not Found');
    expect(res.body).toHaveProperty('message');
  });
});
