import spawnCjs from '../dist/index.cjs';
import spawnMjs from '../dist/index.mjs';
import spawnSrc from '../src/index';
import * as wildSpawnMjs from '../dist/index.mjs';
import * as wildSpawnSrc from '../src/index';

const methods = ['sync', 'async', 'spawnAsync', 'spawnSync'];

/**
 * CommonJS modules imported from ESM may wrap the function
 * in one or two `default` properties, so peel them off.
 */
const unwrap = (mod: any) => {
  while (typeof mod !== 'function' && mod?.default) mod = mod.default;
  return mod;
};

describe('esm default import is function', () => {
  it('dist/index.mjs', () => {
    expect(typeof spawnMjs).toBe('function');
  });

  it('src/index.ts', () => {
    expect(typeof spawnSrc).toBe('function');
  });
});

describe('esm namespace import should have the correct shape', () => {
  it('dist/index.mjs', () => {
    expect(typeof wildSpawnMjs).toBe('object');
    expect(typeof wildSpawnMjs.default).toBe('function');
    for (const method of methods) {
      expect(typeof wildSpawnMjs[method]).toBe('function');
    }
  });

  it('src/index.ts', () => {
    expect(typeof wildSpawnSrc).toBe('object');
    expect(typeof wildSpawnSrc.default).toBe('function');
    for (const method of methods) {
      expect(typeof wildSpawnSrc[method]).toBe('function');
    }
  });
});

describe.each([
  ['dist/index.cjs', unwrap(spawnCjs)],
  // not unwrapped: the ESM default export must be the function itself
  ['dist/index.mjs', spawnMjs],
  ['src/index.ts', unwrap(spawnSrc)]
])('%s', (_name, spawn) => {
  it('exports a function', () => {
    expect(typeof spawn).toBe('function');
  });

  it.each(methods)('exposes %s()', (method) => {
    expect(typeof spawn[method]).toBe('function');
  });
});
