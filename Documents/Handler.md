# Handlers

WolfBot's functionality is split into modular **handlers**. Each handler type lives in a dedicated folder and is discovered and loaded automatically at startup (handlers are `require()`d at boot, no manual registration needed).

## Handler types

| Handler | Folder | How it's loaded |
| --- | --- | --- |
| Prefix commands | `src/commands/<Category>/` | Flattened and loaded into `client.commands` |
| Slash commands | `src/slashcmd/` | Loaded into `client.slashCommands` and registered via Discord |
| Events | `src/events/` | Registered on the client at startup |
| Schemas | `src/Schema/` | Plain Mongoose models, required where needed |

> Info: `src/utils/getBasePath.js` returns `./src` in dev and `./build` in production.

> Any code that reads files or config from the filesystem should use it instead of hardcoding a path.

## Prefix commands

- **Location:** `src/commands/<Category>/<name>.js` (top level only — subfolders are not detected).
- **Prefix:** `w!` (so `w!<name>` triggers the command).
- **Exported keys:**

| Key | Type | Required | Purpose |
| --- | --- | --- | --- |
| `name` | `string` | Yes | Command name. |
| `alias` | `array` | No | Extra names that also trigger the command. |
| `execute(client, message, args)` | `function` | Yes | Runs when the command fires. |

Example:

```js
module.exports = {
  name: "ping",
  alias: ["pong"],

  execute(client, message, args) {
    message.channel.send("Pong!");
  }
};
```

---

## Slash commands

- **Location:** `src/slashcmd/<name>.js` (flat folder).
- Handlers are loaded into `client.slashCommands`; global registration is done by running `npm run slash` after adding or changing a slash command (it is not run at startup).
- **Exported keys:**

| Key | Type | Required | Purpose |
| --- | --- | --- | --- |
| `data` | `SlashCommandBuilder` | Yes | Describes the command (name, description, options). |
| `run(client, interaction)` | `function` | Yes | Async function that handles the command. |

Basic example:

```js
const { SlashCommandBuilder } = require("discord.js")

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Replies with Pong!"),

  async run(client, interaction) {
    await interaction.reply("Pong!");
  }
};
```

---

## Events

- **Location:** `src/events/<name>.js`.
- **Exported keys:**

| Key | Type | Required | Purpose |
| --- | --- | --- | --- |
| `name` | `string` | Yes | Discord event name (e.g. `interactionCreate`). |
| `once` | `boolean` | No | If `true`, the listener runs only once. |
| `execute(client, ...args)` | `function` | Yes | Called when the event fires. |

Example:

```js
module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`Logged in as ${client.user.tag}`);
  }
};
```

> Note: `ready.js` in this repo uses the event name `clientReady`, not `ready`.

---

## Schemas

- **Location:** `src/Schema/` (capital `S`, files named like `*-schema.js`).
- Schemas are plain Mongoose `Schema` + `model` definitions, required from the commands that need them.

Example:

```js
const { Schema, model } = require("mongoose")

const name = new Schema({
  guildID: String,
  userID: String
});

module.exports = model('name', name)
```

---

## Adding a new handler

1. **Create the file** in the correct folder (see the table at the top).
2. **Follow the export shape** shown in the matching example.
3. **Restart the bot** (`npm run dev` for hot-reload, or `npm run build` + `npm start` in production).
4. **Slash commands only:** run `npm run slash` once to register them on Discord.

## Compatibility notes

- Prefix command names are flattened, so the file must live in a top-level `commands/<Category>/` folder to be discovered.
- Slash commands live in a single flat folder; a duplicated `data.name` between two files results in one overwriting the other (see `decrypt`/`old-decrypt.js`).
- The `name`/`alias`/`execute` signature of prefix commands and the `data`/`run` shape of slash commands are matched exactly when the handlers are loaded, so keep the exported keys as documented.

## Where to find real usage

- Prefix commands: `src/commands/` (e.g. `src/commands/Economy/`, `src/commands/Music/`).
- Slash commands: `src/slashcmd/` (e.g. `ping.js`, `database.js`).
- Events: `src/events/` (e.g. `interactionCreate.js`, `ready.js`).
- Schemas: `src/Schema/` (e.g. `economia-schema.js`, `xp-schema.js`).

For more detailed information, see the full [Handlers reference](/Documents/Handlers.md).

## En español
[Handler.es.md](/Documents/Handler.es.md) – This document is also available in Spanish.