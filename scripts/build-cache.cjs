const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const projectRoot = path.resolve(__dirname, '..');
const srcDir = path.join(projectRoot, 'src');
const tmpDir = path.join(projectRoot, 'tmp');
const checksumFile = path.join(tmpDir, '.src-checksum');

const extraFiles = ['tsup.config.ts', 'tsconfig.json', 'tsconfig.build.json', 'tsconfig.dts.json', 'package.json'];

function getSrcChecksum() {
  const files = [];

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        files.push(fullPath);
      }
    }
  }

  walk(srcDir);

  for (const file of extraFiles) {
    const fullPath = path.join(projectRoot, file);
    if (fs.existsSync(fullPath)) {
      files.push(fullPath);
    }
  }

  files.sort();

  const hash = crypto.createHash('sha256');
  for (const file of files) {
    const relativePath = path.relative(projectRoot, file);
    const content = fs.readFileSync(file);
    hash.update(relativePath);
    hash.update(content);
  }

  return hash.digest('hex');
}

function main() {
  const currentChecksum = getSrcChecksum();

  let previousChecksum = null;
  if (fs.existsSync(checksumFile)) {
    previousChecksum = fs.readFileSync(checksumFile, 'utf8').trim();
  }

  if (previousChecksum !== currentChecksum) {
    console.log('src folder checksum changed. Running build and pack...');
    execSync('yarn run build', { cwd: projectRoot, stdio: 'inherit' });
    execSync('yarn run pack', { cwd: projectRoot, stdio: 'inherit' });
    fs.writeFileSync(checksumFile, currentChecksum);
    console.log('Build and pack completed. Checksum updated.');
  } else {
    console.log('src folder checksum unchanged. Skipping build and pack.');
  }
}

main();
