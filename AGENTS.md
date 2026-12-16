# AGENTS.md

## Project Overview
`cross-spawn` is a cross-platform solution to Node's `child_process#spawn` and `child_process#spawnSync`, fixing Windows path extension, shebang, spacing, and command shim issues.

## Build, Test & Lint Commands
- **Test Suite**: `npm test` (or `npx jest --env node --detectOpenHandles --runInBand`)
- **Lint**: `npm run lint` (runs ESLint with `--fix`)
- **Type Declaration Build**: `npm run build:types` (or via `tsconfig.build.json`)

## Architecture & Code Conventions
- Written in modern JavaScript / TypeScript with ESM and CJS dual package exports (`dist/index.cjs`, `dist/index.mjs`, `dist/index.d.ts`).
- Core utilities located in `src/util/` (`command.js`, `escape.js`, `extend-path.js`, `pathKey.js`, `resolveCommand.js`, `shebang.js`, `validate.js`).
- Test suite located in `test/` with comprehensive coverage for spawn, spawnSync, windows escaping, shebangs, and fixtures.

## Key Reference Documentation
- [README.md](./README.md) — Comprehensive usage guide, caveats, Windows argument escaping rules, and shebang support limitations.

## File Editing Protocol
- **Backup First**: Before editing any file, create a backup copy using the format `<filename>.ext.bak-<sessionId>` (e.g., `index.ts.bak-abc123`) so changes can be reverted if needed.

## Commit Protocol
- When user asks to commit, use the `git-committer` subagent (`.github/agents/git-committer.md`) to generate conventional commit messages.
- **Do NOT auto-commit** unless the user explicitly requests it. The subagent writes to `tmp/commit.txt`; user must approve before `git commit` runs.
