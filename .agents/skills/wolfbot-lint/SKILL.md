---
name: wolfbot-lint
description: Lint WolfBot JavaScript with the repository ESLint setup and fix actionable lint findings.
---

# WolfBot Lint

Use this skill for linting or ESLint configuration work.

- Read `AGENTS.md`, `eslint.config.js`, and the relevant files first.
- Run `npm run lint` for a read-only repository lint pass; use `npx eslint path/to/file.js` for a focused pass.
- The flat ESLint config uses Node globals and CommonJS, and skips generated `build/`, `old_builds/`, and `temp_build/` output.
- ESLint 10 requires Node 20.19+ (or 22.13+); this is stricter than the bot's documented Node 18 runtime minimum.
- Lint reports unused variables as warnings while keeping correctness rules such as undefined names enabled. Fix meaningful errors without reformatting unrelated legacy files.
- Autofix only the requested or directly affected files, then inspect `git diff` because `--fix` can rewrite code.
- Report remaining diagnostics honestly; do not silence a rule globally just to make the command pass.
