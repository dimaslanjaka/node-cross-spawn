import spawnCjs from '../dist/index.cjs';
import spawnMjs from '../dist/index.mjs';
import spawnSrc from '../src/index';

const methods = ['sync', 'async', 'spawnAsync', 'spawnSync'];

/**
 * CommonJS modules imported from ESM may wrap the function
 * in one or two `default` properties, so peel them off.
 */
const unwrap = (mod: any) => {
  while (typeof mod !== 'function' && mod?.default) mod = mod.default;
  return mod;
};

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
