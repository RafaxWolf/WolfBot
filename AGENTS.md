# Repository Guidelines

## Project Structure & Modules

WolfBot is a CommonJS Discord bot. Application source lives in `src/`: prefix commands are grouped under `commands/<Category>/`, slash commands under `slashcmd/`, Discord listeners under `events/`, shared code under `functions/`, Mongoose models under `Schema/`, and utilities under `utils/`. `build.js` copies eligible source files into `build/`; `.buildignore` controls which source files it skips. `Documents/` contains project documentation. There is no dedicated test directory or test script.

## Build, Run & Development

- `npm run dev` starts `src/index.js` with Nodemon for local development.
- `npm run build` generates the production files in `build/`. If a build already exists, the script asks before backing it up and replacing it.
- `npm start` runs `build/index.js`.
- `npm run slash` registers slash commands with Discord; use it when slash command definitions change.
- `npm run lint` runs ESLint without modifying files.
- `npm test` runs the built-in Node test runner.

## Style & Naming

Use JavaScript and the existing CommonJS style (`require`, `module.exports`). Follow nearby files: commands export `name`, optional `alias`, and `execute(client, message, args)`; slash commands export `data` and `run(client, interaction)`; events export `name` and `execute`. Keep commands in the relevant category and use descriptive lower-case filenames, such as `rank.js`. Formatting is not fully uniform, so avoid reformatting unrelated code.

## Testing

No test files or coverage target exist yet. Add focused tests with Node's built-in `node:test` under `test/`, then run `npm test`; also run `node --check <file>` on edited JavaScript and exercise affected behavior in a development bot when practical. Do not run `npm run build` without accounting for its prompt and existing `build/` backup behavior.

## Commits & Pull Requests

Recent commit subjects are short and informal, with no enforced convention. Use a concise verb-led summary (for example, `fix: handle missing buildignore`). PRs should describe the user-visible change, list manual checks, note configuration changes, and include relevant Discord screenshots when they clarify a visual change.

## Security & Configuration

Keep tokens and database credentials in `.env`; use `.env.template` as the reference and never commit secrets. Check `.buildignore` when adding files so development-only or sensitive files are not copied into the production build.
