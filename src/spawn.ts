import cp from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as enoent from './enoent.js';
import { extendPath } from './util/extend-path.js';
import parse from './parse.js';

export interface ExtendedSpawnOptions extends cp.SpawnOptions {
  /**
   * Prepend project-local executable directories (node_modules/.bin, venv, .venv, vendor/bin)
   * to PATH for the child process. Defaults to `true`.
   */
  extendPath?: boolean;
  /** Extra directories to prepend to PATH, resolved against `cwd`. */
  extraPaths?: string[];
}

/**
 * Normalize `(args, options)` the same way `parse` does, then apply the extended PATH.
 * This must happen before `parse`, since command resolution reads `options.env`.
 */
function withExtendedPath(
  args: readonly string[] | cp.SpawnOptions | undefined,
  options?: ExtendedSpawnOptions
): [string[], cp.SpawnOptions] {
  let realArgs: string[] = [];
  let opts: ExtendedSpawnOptions | undefined = options;

  if (args && !Array.isArray(args)) {
    opts = args as ExtendedSpawnOptions;
  } else if (args) {
    realArgs = args as string[];
  }

  const { extendPath: enabled = true, extraPaths, ...rest } = opts ?? {};
  if (!enabled) return [realArgs, rest];

  const cwd = typeof rest.cwd === 'string' ? rest.cwd : rest.cwd instanceof URL ? fileURLToPath(rest.cwd) : undefined;

  return [realArgs, { ...rest, env: extendPath({ cwd, env: rest.env, extraPaths }) }];
}

/**
 * @description
 * @param command - Command.
 * @param  args - Arguments.
 * @param options - Spawn Options.
 * @returns Return Promise.
 */
export function spawn(
  command: string,
  args: string[] | ExtendedSpawnOptions,
  options?: ExtendedSpawnOptions
) /*:import('child_process').ChildProcess*/ {
  // Extend PATH, then parse the arguments
  const [realArgs, realOptions] = withExtendedPath(args, options);
  const parsed = parse(command, realArgs, realOptions);

  // Spawn the child process
  const spawned = cp.spawn(parsed.command, parsed.args, parsed.options);

  // Hook into child process "exit" event to emit an error if the command
  // does not exists, see: https://github.com/IndigoUnited/node-cross-spawn/issues/16
  enoent.hookChildProcess(spawned, parsed);

  return spawned;
}

/**
 * return of require('child_process').spawnSync
 */
export type spawnSyncReturn =
  | cp.SpawnSyncReturns<Buffer | string>
  | {
      [key: string]: any;
      status: number;
      signal: any;
      output: (null | Buffer)[];
      pid: number;
      stdout: Buffer;
      stderr: Buffer;
      error: any;
    };

/**
 * @description
 * @param command - Command.
 * @param args - Arguments.
 * @param options - Spawn Options.
 * @returns Return Promise.
 */
export function spawnSync(command: string, args: string[], options?: ExtendedSpawnOptions): spawnSyncReturn {
  // Extend PATH, then parse the arguments
  const [realArgs, realOptions] = withExtendedPath(args, options);
  const parsed = parse(command, realArgs, realOptions);

  // Spawn the child process
  const result = cp.spawnSync(parsed.command, parsed.args, parsed.options) as spawnSyncReturn;

  // Analyze if the command does not exist, see: https://github.com/IndigoUnited/node-cross-spawn/issues/16
  const error = result.error || enoent.verifyENOENTSync(result.status, parsed);

  if (error) {
    result.error = error;
  }

  return result;
}

/**
 * Spawn asynchronously.
 * @description
 * @param command - Command.
 * @param args - Arguments.
 * @param options - Spawn Options.
 * @returns Return Promise.
 */
export function spawnAsync(
  command: string,
  args: string[],
  options?: ExtendedSpawnOptions
): Promise<{ stdout: string; stderr: string; output: string; error: string | null; err: string | null }> {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    const child = spawn(command, args, options);

    // Capture stdout
    if (child.stdout && 'on' in child.stdout) {
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (data) => {
        stdout += data;
      });
    }

    // Capture stderr
    if (child.stderr && 'on' in child.stderr) {
      child.stderr.setEncoding('utf8');
      child.stderr.on('data', (data) => {
        stderr += data;
      });
    }

    child.on('close', (code, signal) => {
      // Should probably be 'exit', not 'close'
      /* if (code !== 0) {
                console.log('[ERROR]', command, ...args, 'dies with code', code, 'signal', signal);
            }*/
      // Process completed
      const err = code !== 0 ? [command, ...args, 'dies with code', code, 'signal', signal].join(' ') : null;
      resolve({
        stdout,
        stderr,
        error: err,
        err,
        output: `${stdout}\n\n${stderr}`
      });
    });

    /*
        child.on('error', function (err) {
            // Process creation failed
            resolve(err);
        });*/
  });
}

export const _enoent = enoent;
export const _parse = parse;
export const async = spawnAsync;
export const sync = spawnSync;
