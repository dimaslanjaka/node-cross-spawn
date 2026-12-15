import * as fs from 'node:fs';
import * as path from 'node:path';
import pathKey from './pathKey.js';

/**
 * Get project-local executable directories.
 * @param {string} [cwd=process.cwd()] - Current working directory.
 * @returns {string[]} Array of existing executable paths.
 */
export function getExecutablePaths(cwd = process.cwd()) {
  const paths = [
    // Node.js binaries
    'node_modules/.bin',

    // Python virtual environments
    'venv/bin',
    'venv/Scripts',

    // Python alternative
    '.venv/bin',
    '.venv/Scripts',

    // PHP Composer
    'vendor/bin'
  ];

  return paths.map((directory) => path.resolve(cwd, directory)).filter((directory) => fs.existsSync(directory));
}

/**
 * Extend PATH without modifying process.env.
 * @param {Object} [options={}] - Options object.
 * @param {string} [options.cwd=process.cwd()] - Current working directory.
 * @param {NodeJS.ProcessEnv} [options.env=process.env] - Environment variables object.
 * @param {string[]} [options.extraPaths=[]] - Extra paths to append/prepend.
 * @returns {NodeJS.ProcessEnv} Extended environment variables object.
 */
export function extendPath(options = {}) {
  const { cwd = process.cwd(), env = options.env || process.env, extraPaths = [] } = options;
  const pKey = pathKey({ env });
  const existingPath = env[pKey] || env.PATH || env.Path || '';

  const paths = [
    ...getExecutablePaths(cwd),
    ...extraPaths.map((directory) => path.resolve(cwd, directory)),
    existingPath
  ];

  const uniquePaths = [...new Set(paths.filter(Boolean))].join(path.delimiter);

  return {
    ...env,
    [pKey]: uniquePaths,
    ...(pKey !== 'PATH' ? { PATH: uniquePaths } : {})
  };
}
