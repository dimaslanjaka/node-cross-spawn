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
    types: 'src/types.ts',
    parse: 'src/parse.js',
    enoent: 'src/enoent.js',
    'util/command': 'src/util/command.js',
    'util/escape': 'src/util/escape.js',
    'util/extend-path': 'src/util/extend-path.js',
    'util/pathKey': 'src/util/pathKey.js',
    'util/resolveCommand': 'src/util/resolveCommand.js',
    'util/shebang': 'src/util/shebang.js',
    'util/validate': 'src/util/validate.js'
  },
  format: ['cjs', 'esm'],
  dts: {
    resolve: true,
    entry: {
      index: 'src/index.ts'
    }
  },
  splitting: false,
  sourcemap: false,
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
