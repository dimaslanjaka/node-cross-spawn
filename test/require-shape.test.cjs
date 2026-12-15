'use strict';

const spawn = require('../dist/index.cjs');

describe('require("../dist/index.cjs")', () => {
  it('returns the function directly', () => {
    expect(typeof spawn).toBe('function');
  });

  it.each(['sync', 'async', 'spawnAsync', 'spawnSync'])('exposes %s()', (method) => {
    expect(typeof spawn[method]).toBe('function');
  });
});
