#!/usr/bin/env node

'use strict';

const { spawnSync } = require('cross-spawn');

function ppidSync() {
  const res =
    process.platform === 'win32'
      ? spawnSync('wmic', ['process', 'where', `(processid=${process.pid})`, 'get', 'parentprocessid'])
      : spawnSync('ps', ['-o', 'ppid=', '-p', String(process.pid)]);

  const lines = res.stdout.toString().split(/\r?\n/);
  const line = lines.find((l) => /^\s*\d+\s*$/.test(l)) || lines.find((l) => l.trim().length > 0) || '';
  return parseInt(line.trim(), 10);
}

console.log(ppidSync());
