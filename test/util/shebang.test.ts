'use strict';

import { describe, it, afterEach, jest } from '@jest/globals';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { readShebang } from '../../src/util/shebang.js';

describe('readShebang', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should read the shebang command', () => {
    const close = jest.spyOn(fs, 'closeSync');

    assert.equal(readShebang(path.join(__dirname, '../fixtures/shebang')), 'node');
    assert.equal(close.mock.calls.length, 1);
  });

  it('should read the shebang command of a short file without a trailing newline', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cross-spawn-'));
    const file = path.join(dir, 'shebang');

    try {
      fs.writeFileSync(file, '#!/usr/bin/env node');

      assert.equal(readShebang(file), 'node');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('should return null if the file has no shebang', () => {
    assert.equal(readShebang(path.join(__dirname, '../fixtures/echo.js')), null);
  });

  it('should close the file descriptor when reading fails, including descriptor zero', () => {
    jest.spyOn(fs, 'openSync').mockReturnValue(0);
    jest.spyOn(fs, 'readSync').mockImplementation(() => {
      throw new Error('read failed');
    });
    const close = jest.spyOn(fs, 'closeSync').mockImplementation(() => {});

    assert.equal(readShebang('command'), null);
    assert.equal(close.mock.calls.length, 1);
    assert.equal(close.mock.calls[0][0], 0);
  });

  it('should close the file descriptor when the file is a directory', () => {
    const open = jest.spyOn(fs, 'openSync');
    const close = jest.spyOn(fs, 'closeSync');

    assert.equal(readShebang(__dirname), null);

    // Opening a directory fails on Windows, but succeeds on other platforms and then reading fails
    const successOpenCalls = open.mock.calls.filter((call: any) => call.error === undefined);
    assert.equal(close.mock.calls.length, successOpenCalls.length);
  });

  it('should not close a file descriptor when opening fails', () => {
    jest.spyOn(fs, 'openSync').mockImplementation(() => {
      throw new Error('open failed');
    });
    const close = jest.spyOn(fs, 'closeSync').mockImplementation(() => {});

    assert.equal(readShebang('command'), null);
    assert.equal(close.mock.calls.length, 0);
  });

  it('should return null when closing also fails', () => {
    jest.spyOn(fs, 'openSync').mockReturnValue(0);
    jest.spyOn(fs, 'readSync').mockImplementation(() => {
      throw new Error('read failed');
    });
    jest.spyOn(fs, 'closeSync').mockImplementation(() => {
      throw new Error('close failed');
    });

    assert.equal(readShebang('command'), null);
  });
});
