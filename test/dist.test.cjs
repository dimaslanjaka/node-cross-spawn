'use strict';

const { beforeAll, describe, expect, it } = require('@jest/globals');

// Load the CJS dist bundle directly (the built output for consumers)
const cp = require('../dist/index.cjs');

describe('dist CJS bundle', () => {
  it('should export default spawn function', () => {
    expect(cp).toBeDefined();
    expect(typeof cp).toBe('function');
  });

  it('should have .spawn property', () => {
    expect(cp.spawn).toBeDefined();
    expect(typeof cp.spawn).toBe('function');
  });

  it('should have .sync property', () => {
    expect(cp.sync).toBeDefined();
    expect(typeof cp.sync).toBe('function');
  });

  it('should have .async property', () => {
    expect(cp.async).toBeDefined();
    expect(typeof cp.async).toBe('function');
  });

  it('should have .spawnSync property', () => {
    expect(cp.spawnSync).toBeDefined();
    expect(typeof cp.spawnSync).toBe('function');
  });

  it('should have .spawnAsync property', () => {
    expect(cp.spawnAsync).toBeDefined();
    expect(typeof cp.spawnAsync).toBe('function');
  });

  it('should have ._parse property', () => {
    expect(cp._parse).toBeDefined();
  });

  it('should have ._enoent property', () => {
    expect(cp._enoent).toBeDefined();
  });
});

describe('spawnSync from dist', () => {
  it('should execute git status successfully', () => {
    const result = cp.spawnSync('git', ['status']);
    expect(result).toBeDefined();
    expect(result).toHaveProperty('stdout');
    expect(result).toHaveProperty('stderr');
    expect(result).toHaveProperty('status');
    expect(result).toHaveProperty('pid');
    expect(Buffer.isBuffer(result.stdout)).toBe(true);
  });
});

describe('async spawn from dist', () => {
  let result;

  beforeAll(async () => {
    result = await cp.async('git', ['status']);
  });

  it('should have all expected properties', () => {
    expect(result).toHaveProperty('output');
    expect(result).toHaveProperty('error');
    expect(result).toHaveProperty('stderr');
    expect(result).toHaveProperty('stdout');
  });

  it('should succeed (error is null)', () => {
    expect(result.error).toBeNull();
  });

  it('should contain git status output', () => {
    expect(result.stdout).toContain('On branch');
  });
});
