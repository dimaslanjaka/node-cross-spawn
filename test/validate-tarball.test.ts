import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { execSync } from 'child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

describe('validate tarball release', () => {
  const projectRoot = resolve(__dirname, '..');
  const tarballPath = join(projectRoot, 'release', 'cross-spawn.tgz');
  const fixtures = ['cross-spawn-sample.cjs', 'cross-spawn-sample.mjs'];
  let tmpDir: string;

  const run = (command: string, cwd: string) => execSync(command, { cwd, stdio: 'inherit' });

  beforeAll(() => {
    run('yarn run build:cache', projectRoot);

    // Fresh directory outside the project
    tmpDir = mkdtempSync(join(tmpdir(), 'cross-spawn-test-'));
    writeFileSync(join(tmpDir, 'package.json'), JSON.stringify({ name: 'test-project', private: true }));
    run(`npm install "${tarballPath}"`, tmpDir);

    for (const file of fixtures) {
      copyFileSync(join(__dirname, 'fixtures', file), join(tmpDir, file));
    }
  }, 120_000);

  afterAll(() => {
    if (tmpDir) rmSync(tmpDir, { recursive: true, force: true });
  });

  it.each(fixtures)('should execute %s successfully', (file) => {
    const output = execSync(`node ${file}`, { cwd: tmpDir, encoding: 'utf8' });

    // The script should print a PID
    expect(output.trim()).toMatch(/^[1-9]\d*$/);
  });
});
