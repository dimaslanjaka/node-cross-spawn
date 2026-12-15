'use strict';

/** @type {import('jest').Config} */
const config = {
  verbose: true,
  testMatch: [`**/__tests__/**/*.+(ts|tsx|js|cjs|mjs)`, `**/?(*.)+(spec|test).+(ts|tsx|js|cjs|mjs)`],
  testPathIgnorePatterns: ['<rootDir>/node_modules', '<rootDir>/dist', '<rootDir>/tmp'],
  modulePathIgnorePatterns: ['<rootDir>/dist/', '<rootDir>/build/', '<rootDir>/public/', '<rootDir>/tmp/'],
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  moduleFileExtensions: ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'json', 'node'],
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      // required due to custom location of tsconfig.json configuration file
      // https://kulshekhar.github.io/ts-jest/docs/getting-started/options/tsconfig
      { tsconfig: './tsconfig.json' }
    ],
    'should-function.test.ts': ['ts-jest', { tsconfig: './tsconfig.json', useESM: true }],
    // Use babel-jest for .tsx, .jsx, .js, .mjs, .cjs files
    '^.+\\.(jsx|js|mjs|cjs)$': ['babel-jest', { rootMode: 'upward' }]
  },
  collectCoverageFrom: [
    'src/**/*.{js,ts}',
    '!**/node_modules/**',
    '!**/vendor/**',
    '!**/test/**',
    '!**/*.test.{js,ts}'
  ],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1'
    //"^path-key$": require.resolve("path-key"),
  }
};

module.exports = config;
