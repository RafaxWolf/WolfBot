# Handlers

WolfBot separates its functionality into modular **handlers**. Commands and events load at startup; button, menu, and modal handlers are discovered in their folders and routed through `src/events/interactionCreate.js`.

***Language***
- [🇪🇸 Español](./Handler.es.md)
- 🇺🇸 English

## Handler types

| Handler | Folder | How it's loaded |
| --- | --- | --- |
| Prefix commands | `src/commands/<Category>/` | Flattened and loaded into `client.commands` |
| Slash commands | `src/slashcmd/` | Loaded into `client.slashCommands` and registered via Discord |
| Events | `src/events/` | Registered on the client at startup |
| Interaction Handlers | `src/interactions/<type>/` | Routed by `interactionCreate` |
| Schemas | `src/Schema/` | Plain Mongoose models, required where needed |

> Info: `src/utils/getBasePath.js` returns `./src` in dev and `./build` in production.

> Any code that reads files or config from the filesystem should use it instead of hardcoding a path.

## Interaction handlers

`src/events/interactionCreate.js` identifies the interaction type and delegates to a dedicated handler:

| Type | Folder | Current example |
| --- | --- | --- |
| Slash commands | `src/slashcmd/<name>.js` | `slashInteractionHandler` finds the command in `client.slashCommands` and runs `run` |
| Select menus | `src/interactions/selectMenus/<feature>.js` | `workshop.js` handles the `workshop` menu |
| Buttons | `src/interactions/buttons/<feature>.js` | `verification.js` handles the `verification` button |
| Modals | `src/interactions/modals/<feature>.js` | `report.js` handles the `report` form |

### Creating an interaction handler

1. For an existing button, menu, or modal type, create its own file in that folder, such as `src/interactions/buttons/greeting.js`.
2. Export `{ customId, execute(client, interaction) }`. `customId` must match the component; `src/functions/interactionHandler.js` discovers these files at startup.
3. Put the action in `execute`. You do not need to edit the event or loader to add another feature of the same type.
4. In the component that starts the interaction, use the same ID with `setCustomId('greeting')` (or `ModalBuilder#setCustomId('greeting')` for a modal).
5. For a new Discord interaction type, create its folder under `src/interactions/` and add its Discord.js type check in `src/events/interactionCreate.js`; the loader discovers the folder automatically.

Minimal button handler example:

```js
module.exports = {
  customId: 'my-id',
  async execute(client, interaction) {
    await interaction.reply('Button received!');
  }
};
```

Each file represents one feature, like each prefix command has its own file in a category folder.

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

For the Spanish version, see [Handler.es.md](./Handler.es.md).
