const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const REQUIRED_FILES = [
  'app.js',
  'package.json',
  'public/index.html',
  'public/style.css',
  'public/script.js',
  'src/routes/api.js',
  'src/data/pipelineData.js'
];

function runBuild() {
  console.log('=== CI/CD Notification System: Build Validation ===');

  const missing = REQUIRED_FILES.filter(
    (relPath) => !fs.existsSync(path.join(ROOT, relPath))
  );

  if (missing.length > 0) {
    console.error('Build failed! Missing required files:');
    missing.forEach((f) => console.error(`  - ${f}`));
    process.exit(1);
  }

  // Verify app module loads cleanly without syntax or missing-require errors
  try {
    require(path.join(ROOT, 'app.js'));
  } catch (err) {
    console.error('Build failed while loading app.js:', err.message);
    process.exit(1);
  }

  console.log(`Validated ${REQUIRED_FILES.length} required application files.`);
  console.log('Build Status: SUCCESS');
}

runBuild();
