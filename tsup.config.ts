import { defineConfig } from 'tsup';
import { builtinModules } from 'node:module';
import pkg from './package.json';

/**
 * Packages that should be bundled (not externalized)
 */
const bundledPackages = [
  'p-limit',
  'deepmerge-ts',
  'hexo-is',
  'is-stream',
  'markdown-it',
  'node-cache',
  'is-file-stream',
  'strip-ansi',
  'ansi-regex'
];

/**
 * List external dependencies, excluding specific packages that should be bundled
 */
const externalPackages = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.devDependencies ?? {}),
  'hexo',
  'warehouse',
  'hexo-util',
  'canvas',
  'jsdom',
  'mime-db',
  'sbg-utility',
  'through2',
  'gulp',
  'bluebird'
].filter((pkgName, idx, arr) => !bundledPackages.includes(pkgName) && arr.indexOf(pkgName) === idx);

const nodeBuiltinModules = builtinModules.flatMap((moduleName) => [moduleName, `node:${moduleName}`]);

/**
 * Generate external array for tsup (strings and RegExp patterns)
 */
const external = [...externalPackages, ...nodeBuiltinModules];

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'index-safe': 'src/index-safe.ts',
    spawn: 'src/spawn.ts',
    types: 'src/types.ts'
  },
  format: ['cjs', 'esm'],
  dts: {
    resolve: true,
    entry: 'src/index.ts'
  },
  splitting: false,
  sourcemap: true,
  clean: true,
  external,
  platform: 'node',
  target: 'node18',
  outDir: 'dist',
  tsconfig: './tsconfig.build.json',
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.mjs'
    };
  }
});
