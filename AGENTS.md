# AGENTS.md

WolfBot is a Discord bot using Node.js, `discord.js` v14, `DisTube` v5 for music, and Mongoose for persistence. No transpiler, no tests, no linter, and no CI exist — verification is manual.

## Commands

- `npm run dev` — run from source with nodemon hot-reload (`src/index.js`).
- `npm run build` — copy `src/` → `build/` via custom `build.js`. Skips (exit 0) if `build/.buildhash` is unchanged. If `build/` exists and sources changed it **prompts y/n interactively** to back up the old build into `old_builds/*.zip` — not safe for unattended CI. Respects `.buildignore`.
- `npm start` — run `build/index.js`. Prod runs from the build, so **edits to `src/` have no effect until you run `npm run build`.**
- `node src/slashcommands.js` — manually register/refresh global slash commands via `REST`. Not run at startup; run it after adding/changing a slash command. `node src/deleteallslash.js` / `src/deleteslashid.js` remove them.

## Architecture / wiring

- Commands are auto-loaded at startup, flat:
  - Prefix: `src/commands/<Category>/<name>.js` (top level only, no subdirs), exports `{ name, alias?, execute(client, message, args) }`. Prefix is `w!`.
  - Slash: `src/slashcmd/<name>.js` (flat), exports `{ data: SlashCommandBuilder, run(client, interaction) }`. The readme's claim of a `commands/<category>/slash/` location is NOT wired in code.
  - Events: `src/events/*.js`, exports `{ name, once?, execute(client, ...) }`. Note `ready.js` uses event name `clientReady`, not `ready`.
- Mongoose schemas live in `src/Schema/` (capital S, `*-schema.js`). An XP/economy document is written for every message in `src/index.js:42` — that path is hot and loud (logs every message to console).
- Mongo: startup DB is chosen in `src/index.js` via `MONGODB_ACTIVE` in `.env` (`atlas` default, `local` for the docker-compose Mongo). All connection logic lives in `src/functions/databaseManager.js` (URIs, DNS override for Atlas, health-check via ping, `connectTo`/`getCurrentDB`/`getStatus`). Swapping between DBs at runtime is done through the `/database` slash command, not by editing startup files. The old `conexion-atlas.js`/`conexion-local.js` were removed.
- Music runs through `src/functions/musicHandler.js` (DisTube). `YouTubePlugin` is commented out; source resolution relies on the `YtDlpPlugin` and ffmpeg must be on PATH (the Dockerfile installs it). Music errors append to `./logs/error.log` relative to CWD.
- `src/utils/getBasePath.js` returns `./src` vs `./build` depending on where it runs — use it instead of hardcoding paths in file-system-dependent code.

## Build/config gotchas

- `.env` is required; `src/config.js` **exits** if `TOKEN`/`CLIENTID` are missing. It reads `CLIENTID`/`GUILD` — the readme's `CLIENT_ID`/`GUILD_ID` names are stale. `VERIFICATION_CHANNEL`/`TERMS_CHANNEL` fall back to hardcoded default channel IDs.
- `.buildignore` silently excludes files from `build/` (e.g. `commands/Music/filter.js`, `commands/hacking/hackCompanys.js`, most of `commands/Extras/`, several `slashcmd/*.js`, root data files). A new command listed there will build fine but never ship. `.gitignore` additionally keeps whole dirs out of git (`Templates/`, `Logs/`, `Wordlists/`, `old_config/`, `old_builds/`, `build/`).
- Native deps (`canvas`, `@discordjs/opus`, `@distube/yt-dlp`) need a build toolchain; their install scripts are whitelisted in `package.json` `allowScripts`.
- `nodemon.json` ignores `-base.js` and `-player-script.js` filenames — don't reuse those suffixes for committed files.

## Conventions

- Code comments, console output, and user-facing embed strings are **Spanish**; keep new code consistent.
- The bot is tailored to one server (hardcoded guild/channel/role/user IDs throughout). Keep existing hardcoded IDs unless you intend behavior changes.
- Docs for handler file formats: `Documents/Handlers.md`. Readme lives at `readme.md` (English) and `readme.es.md` (Spanish).