# WolfBot

WolfBot is a Discord bot built with JavaScript over more than four years of development. It offers a set of features for managing Discord communities, including verification, moderation, and customizable commands.

***Language***
- [🇪🇸 Español](/readme.es.md)
- 🇺🇸 English

## Table of contents
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Bot](#running-the-bot)
- [Docker Compose](#docker-compose)
- [FAQ](#faq)
- [Handlers](#handlers)
- [Tests](#tests)
- [Embeds](#embeds)
- [Author](#author)
- [License](#license)

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/RafaxWolf/WolfBot.git
   cd WolfBot
   ```

2. Install dependencies (Node.js >=18 required):
   ```bash
   npm install          # or pnpm install
   ```

## Configuration

Create a `.env` file in the repository root with the following variables:

```dotenv
CLIENT_ID              = <Bot ID>
GUILD_ID               = <Server ID>
VERIFICATION_CHANNEL   = <Verification Channel ID>
TOKEN                  = "<Bot Token>"

# MongoDB Atlas connection
MONGODB_USER            = "<MongoDB User>"
MONGODB_PASSWD          = "<MongoDB Password>"
```

> **Tip:** Keep the `.env` file out of source control by adding it to `.gitignore`.

## Running the Bot

### Development mode

```bash
npm run dev
```

### Production mode

```bash
npm start
```

## Docker Compose

The repository ships with a `Dockerfile` and `docker-compose.yml`. They build an image for the bot and spin up a MongoDB container.

```bash
# Build the image and start both services
docker compose up --build
```

If you only want to rebuild the bot image without touching the database:

```bash
docker compose up --build --no-deps wolfbot-backend
```

## FAQ

**Q: Where can I use this bot?**
A: The bot is intended for use on my official Discord server: [The Hidden Wolf's](https://discord.gg/qPytEmwCSP).

**Q: Is this code private?**
A: The code is open source. Feel free to use it as a starting point, but avoid copying it wholesale.

**Q: How do I contribute?**
A: Fork the repo, create a feature branch, and submit a pull request.

## Handlers

WolfBot's source handlers live under `src/`; `npm run build` copies them into `build/` for production.

### Prefix Commands

- **Location:** `src/commands/<Category>/`
- **File format:** Any `.js` file that exports an object with the following keys:
  - `name` (string)
  - `alias` (array of strings, optional)
  - `execute(client, message, args)` (function)
- **Example (`ping.js`):**

```js
module.exports = {
  name: "ping",
  alias: ["pong"],
  execute(client, message, args) {
    message.channel.send("Pong!");
  }
};
```

### Slash Commands

- **Location:** `src/slashcmd/`
- **File format:** Any `.js` file that exports an object with:
  - `data` – a `SlashCommandBuilder` instance describing the command
  - `run(client, interaction)` – async function handling the command
- **Example (`ping.js`):**

```js
const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Replies with Pong!"),
  async run(client, interaction) {
    await interaction.reply("Pong!");
  }
};
```

### Events

- **Location:** `src/events/`
- **File format:** Any `.js` file that exports an object with:
  - `name` (event name, e.g., `ready`)
  - `execute(client)` – function called when the event fires
- **Example (`ready.js`):**

```js
module.exports = {
  name: "ready",
  execute(client) {
    console.log(`Logged in as ${client.user.tag}`);
  }
};
```

### Schemas

- **Location:** `src/Schema/`
- **File format:** Any `.js` file that exports a Mongoose model.
- **Example (`user.js`):**

```js
const { Schema, model } = require("mongoose");

const UserSchema = new Schema({
  guildID: { type: String, required: true },
  userID: { type: String, required: true },
  // add more fields as needed
});

module.exports = model("User", UserSchema);
```

---

For handler layouts and interaction routing, see the [Handlers guide](./Documents/Handler.md).

## Tests

Run the isolated unit and contract tests with `npm test`. They use Node's built-in test runner and live outside `src/` in [`tests/`](./tests/). See the [testing guide](./Documents/Testing.md) for coverage and boundaries.

## Embeds

For embed helper options and examples, see [Embeds.md](./Documents/Embeds.md).

## Author

- [@RafaxWolf](https://github.com/rafaxwolf)

## License

Mozilla Public License 2.0 – see [LICENSE](LICENSE) or [MPL 2.0](https://choosealicense.com/licenses/mpl-2.0/).
