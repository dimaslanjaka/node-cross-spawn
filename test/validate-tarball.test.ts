import { execSync } from 'child_process';
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { describe, beforeAll, it, expect } from '@jest/globals';

describe('validate tarball release', () => {
  const projectRoot = resolve(__dirname, '..');
  const tarballPath = join(projectRoot, 'release', 'cross-spawn.tgz');
  const tmpDir = join(projectRoot, 'tmp', 'test-project');
  const fixtureCjsPath = join(__dirname, 'fixtures', 'cross-spawn-sample.cjs');
  const fixtureMjsPath = join(__dirname, 'fixtures', 'cross-spawn-sample.mjs');
  const targetCjsPath = join(tmpDir, 'cross-spawn-sample.cjs');
  const targetMjsPath = join(tmpDir, 'cross-spawn-sample.mjs');

  beforeAll(() => {
    // Pack the project into a tarball
    execSync('yarn run build', { cwd: projectRoot, stdio: 'inherit' });
    execSync('yarn run pack', { cwd: projectRoot, stdio: 'inherit' });

    // Create tmp directory if it doesn't exist
    if (!existsSync(tmpDir)) {
      mkdirSync(tmpDir, { recursive: true });
    }

    // Initialize package.json if it doesn't exist
    const packageJsonPath = join(tmpDir, 'package.json');
    if (!existsSync(packageJsonPath)) {
      writeFileSync(packageJsonPath, JSON.stringify({ name: 'test-project', private: true }, null, 2));
    }

    // Install the tarball
    execSync(`npm install ${tarballPath}`, { cwd: tmpDir, stdio: 'inherit' });

    // Copy the test fixtures
    copyFileSync(fixtureCjsPath, targetCjsPath);
    copyFileSync(fixtureMjsPath, targetMjsPath);
  });

  it('should execute the cross-spawn sample script successfully', () => {
    const output = execSync('node cross-spawn-sample.cjs', {
      cwd: tmpDir,
      encoding: 'utf8',
      stdio: 'pipe'
    });

    // The script should output a valid PID (parent process ID)
    const pid = parseInt(output.trim(), 10);
    expect(pid).toBeGreaterThan(0);
  });

  it('should execute the cross-spawn sample mjs script successfully', () => {
    const output = execSync('node cross-spawn-sample.mjs', {
      cwd: tmpDir,
      encoding: 'utf8',
      stdio: 'pipe'
    });

    // The script should output a valid PID (parent process ID)
    const pid = parseInt(output.trim(), 10);
    expect(pid).toBeGreaterThan(0);
  });
});
