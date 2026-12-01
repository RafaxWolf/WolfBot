# Testing

WolfBot uses Node.js's built-in `node:test` runner and `node:assert/strict`. Tests live in the repository-level `tests/` directory, outside `src/`, and do not need a Discord token, a live Discord connection, or a MongoDB server.

## Run tests

Run the whole suite:

```bash
npm test
```

Run one test file:

```bash
node --test tests/handlers.test.js
```

## Test map

| File | Coverage |
| --- | --- |
| `tests/discovery.test.js` | Prefix/slash command export contracts, event exports, and Mongoose model loading |
| `tests/handlers.test.js` | Interaction handler discovery, slash dispatch, and button/menu/modal routing |
| `tests/music.test.js` | DisTube event registration and playback, search, queue, and error responses using a fake engine |
| `tests/slash-help.test.js` | Slash help categories, option formatting, field truncation, and page limits |
| `tests/functions.test.js` | Banned song persistence with an in-memory filesystem stub, cooldowns, database offline/error paths, and verification message creation |
| `tests/utilities.test.js` | Random-line selection, base path, embeds, and search result embeds |

The tests call modules directly and replace Discord, DisTube, filesystem, time, or database boundaries with small stand-ins where needed. Command contract checks load every command through the project's real loaders but do not execute command actions.

## What is not covered

These are unit and contract tests. They do not connect to Discord or MongoDB, make HTTP/music provider requests, exercise Discord permissions on a live server, or verify every command's full behavior. Those require integration tests with a separate test bot/server and test database.

The tests set dummy Discord/database environment values only inside the test process so importing command modules does not read a user's `.env` credentials.
