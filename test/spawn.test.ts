import { afterAll, afterEach, beforeAll, describe, expect, it } from '@jest/globals';
import * as mkdirp from 'mkdirp';
import pathKey from 'path-key';
import * as rimraf from 'rimraf';
import { _enoent, _parse, spawn, spawnAsync, spawnSync, sync } from '../src/spawn.js';

describe('spawn.ts unit tests', () => {
  const originalPathEnv = process.env[pathKey()];

  beforeAll(() => mkdirp.sync(`${__dirname}/tmp`));
  afterAll(() => rimraf.sync(`${__dirname}/tmp`));
  afterEach(() => {
    process.env[pathKey()] = originalPathEnv;
  });

  it('should export spawn, spawnSync, spawnAsync, sync, _enoent, and _parse', () => {
    expect(typeof spawn).toBe('function');
    expect(typeof spawnSync).toBe('function');
    expect(typeof spawnAsync).toBe('function');
    expect(typeof sync).toBe('function');
    expect(_enoent).toBeDefined();
    expect(_parse).toBeDefined();
  });

  it('should execute spawn asynchronously and capture output', (done) => {
    const child = spawn('node', [`${__dirname}/fixtures/echo`, 'hello']);
    let stdout = '';

    child.stdout.on('data', (data) => {
      stdout += data;
    });

    child.on('close', (code) => {
      expect(code).toBe(0);
      expect(stdout.trim()).toBe('hello');
      done();
    });
  });

  it('should execute spawnSync successfully', () => {
    const result = spawnSync('node', [`${__dirname}/fixtures/echo`, 'sync-test']);
    expect(result.status).toBe(0);
    expect(result.stdout.toString().trim()).toBe('sync-test');
  });

  it('should execute spawnAsync successfully', async () => {
    const res = await spawnAsync('node', [`${__dirname}/fixtures/echo`, 'async-test']);
    expect(res.error).toBeNull();
    expect(res.stdout.trim()).toBe('async-test');
  });

  it('should execute sync alias successfully', () => {
    const result = sync('node', [`${__dirname}/fixtures/echo`, 'sync-alias-test']);
    expect(result.status).toBe(0);
    expect(result.stdout.toString().trim()).toBe('sync-alias-test');
  });

  it('should handle non-existent command with spawnSync (ENOENT)', () => {
    const result = spawnSync('non-existent-command-xyz-123', []);
    expect(result.error).toBeDefined();
    expect((result.error as any).code).toBe('ENOENT');
  });
});
