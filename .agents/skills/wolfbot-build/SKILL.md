---
name: wolfbot-build
description: Build WolfBot from source and diagnose its build workflow, including build.js and .buildignore.
---

# WolfBot Build

Use this skill when generating or troubleshooting the production build.

- Check `AGENTS.md`, `package.json`, `build.js`, and `.buildignore` before changing build behavior.
- Run `npm run build` to copy eligible files from `src/` into `build/`.
- `.buildignore` is optional. When absent, all source files are included; check for credentials or development-only files before relying on that behavior.
- If `build/` already exists, `build.js` asks before backing it up and replacing it. Do not delete or replace it without accounting for that prompt and the `old_builds/` backup.
- Diagnose build failures at their source. Preserve ignore patterns and the existing backup/hash behavior unless the requested fix requires changing them.
- Report the command outcome and whether a new build was produced. Do not claim a build succeeded based only on syntax checks.
