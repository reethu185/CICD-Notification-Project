const fs = require('fs');
const path = require('path');
const pkg = require('../package.json');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_DEPLOY_DIR = path.join(ROOT, 'deployed-app');

const RUNTIME_ITEMS = [
  'app.js',
  'package.json',
  'package-lock.json',
  'public',
  'src'
];

function resolveTargetDir() {
  const argIndex = process.argv.indexOf('--target');
  const cliTarget = argIndex !== -1 ? process.argv[argIndex + 1] : null;
  const rawTarget = cliTarget || process.env.DEPLOY_DIR || DEFAULT_DEPLOY_DIR;
  const resolved = path.resolve(rawTarget);

  // Guard against accidental root or system directory overwrites
  const parsed = path.parse(resolved);
  if (resolved === parsed.root) {
    throw new Error(`Refusing to deploy to root directory: ${resolved}`);
  }
  const lower = resolved.toLowerCase();
  if (lower === 'c:\\windows' || lower.startsWith('c:\\windows\\')) {
    throw new Error(`Refusing to deploy to system directory: ${resolved}`);
  }

  return resolved;
}

function copyRuntimeArtifacts(targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });

  for (const item of RUNTIME_ITEMS) {
    const srcPath = path.join(ROOT, item);
    if (!fs.existsSync(srcPath)) {
      continue;
    }
    const destPath = path.join(targetDir, item);
    fs.cpSync(srcPath, destPath, { recursive: true, force: true });
  }

  // Copy node_modules if present so the deployed app can start immediately
  const nodeModulesSrc = path.join(ROOT, 'node_modules');
  if (fs.existsSync(nodeModulesSrc)) {
    fs.cpSync(nodeModulesSrc, path.join(targetDir, 'node_modules'), {
      recursive: true,
      force: true
    });
  }

  const manifest = {
    project: pkg.name,
    version: process.env.APP_VERSION || pkg.version,
    buildNumber: process.env.BUILD_NUMBER || 'local',
    deployedAt: new Date().toISOString(),
    targetDir
  };

  fs.writeFileSync(
    path.join(targetDir, 'deployment-manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  return manifest;
}

function runDeploy() {
  console.log('=== CI/CD Notification System: Local Deployment ===');
  try {
    const targetDir = resolveTargetDir();
    const manifest = copyRuntimeArtifacts(targetDir);
    console.log(`Deployed v${manifest.version} to: ${manifest.targetDir}`);
    console.log(`Deployment Timestamp: ${manifest.deployedAt}`);
    console.log('Deployment Status: SUCCESS');
  } catch (err) {
    console.error('Deployment failed:', err.message);
    process.exit(1);
  }
}

runDeploy();
