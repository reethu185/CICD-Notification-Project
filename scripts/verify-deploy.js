const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const targetDir = process.argv[2] || path.resolve(__dirname, '..', 'deployed-app');
const port = Number(process.env.APP_PORT || 3001);
const entryFile = path.join(targetDir, 'app.js');

function checkHealth(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        if (res.statusCode !== 200) {
          return reject(new Error(`Health check returned HTTP ${res.statusCode}`));
        }
        try {
          const parsed = JSON.parse(body);
          if (parsed.status !== 'healthy') {
            return reject(new Error(`Unexpected health status: ${parsed.status}`));
          }
          resolve(parsed);
        } catch (err) {
          reject(new Error(`Invalid JSON from /health: ${err.message}`));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(3000, () => {
      req.destroy(new Error('Health check request timed out'));
    });
  });
}

async function waitForHealth(url, attempts = 10, delayMs = 1000) {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await checkHealth(url);
    } catch (err) {
      if (i === attempts) throw err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function main() {
  console.log(`Verifying deployed application in: ${targetDir} on port ${port}`);
  const child = spawn(process.execPath, [entryFile], {
    cwd: targetDir,
    env: { ...process.env, PORT: String(port), DEPLOY_ENV: 'jenkins-local' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let stderr = '';
  child.stderr.on('data', (d) => {
    stderr += d.toString();
  });

  try {
    const health = await waitForHealth(`http://localhost:${port}/health`);
    console.log('Deployment health verification passed:', JSON.stringify(health));
  } catch (err) {
    console.error('Deployment verification failed:', err.message);
    if (stderr) console.error('App stderr:', stderr);
    process.exitCode = 1;
  } finally {
    child.kill();
  }
}

main();
