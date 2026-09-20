# Embeds

WolfBot exposes a small set of embed helpers so handlers don't have to build `EmbedBuilder` chains by hand every time. All of them live in `src/functions/embedBuilder.js` (and `build/functions/embedBuilder.js` in production builds).

## Builders

| Builder | Purpose |
| --- | --- |
| `normalEmbedBuilder(client, message, options)` | Generic embed used by most commands. |
| `musicEmbedBuilder(client, queue, song, options)` | Player embeds (current song, queue status). |
| `verificationEmbedBuilder(client, termsChannel, options)` | Verification embed shown on the welcome channel. |

This document focuses on `normalEmbedBuilder`, the one you will use most often.

## `normalEmbedBuilder`

```js
normalEmbedBuilder(client, message, {
    color = "White",
    title = "Example",
    description = "No desc Provided",
    showFooter = false,
    fields = null
})
```

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string` | `"White"` | Any Discord color name (e.g. `"Blue"`, `"Red"`, `"Aqua"`) or a hex value like `"#2f3136"`. |
| `title` | `string` | `"Example"` | Title of the embed. |
| `description` | `string` | `"No desc Provided"` | Body text of the embed. |
| `showFooter` | `boolean` | `false` | When `true`, adds a footer with the author's username and avatar. |
| `fields` | `Array` | `null` | Optional `addFields()` entries: `{ name, value, inline }`. |

It returns a ready-to-send `EmbedBuilder` instance, so you can keep chaining more methods on it (`.setTimestamp()`, `.setAuthor()`, `.setURL()`, etc.).

## Minimal example

```js
const { normalEmbedBuilder } = require("../functions/embedBuilder")

const embed = normalEmbedBuilder(client, message, {
    color: "Green",
    title: "Bienvenido",
    description: "Gracias por unirte al servidor."
})

message.channel.send({ embeds: [embed] })
```

## Example with fields

The `fields` option is optional and applied with `.addFields()`. For slash commands it can be handy to show row data:

```js
const { normalEmbedBuilder } = require("../functions/embedBuilder")
const { MessageFlags } = require("discord.js")

const embed = normalEmbedBuilder(client, interaction, {
    color: "Blue",
    title: "Estado de las Bases de Datos",
    description: "Resultado del HealthCheck de las bases de datos configuradas.",
    fields: [
        { name: "Conexión activa", value: active },
        { name: "MongoDB Atlas", value: "OK", inline: true },
        { name: "MongoDB local", value: "OK", inline: true }
    ]
}).setTimestamp()

await interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral })
```

## Using the footer

```js
const embed = normalEmbedBuilder(client, message, {
    color: "Red",
    title: "Aviso",
    description: "Este mensaje es visible solo para ti.",
    showFooter: true
})
```

When `showFooter` is `true` the footer shows `message.author.username`. In a slash command the same object is `interaction.user`, so passing the `interaction` as the second argument works the same way.

## Compatibility notes

- The third argument is an **options object**. Existing calls that omit `fields` are unaffected; `fields` is added on top and never required.
- The function returns a new embed every call, so reusing the returned value is safe.
- For the music player channel embeds use `musicEmbedBuilder`; it already fills requester, thumbnail, URL and the queue status line.

## Where to find real usage

- `src/commands/Music/queue.js`
- `src/functions/musicHandler.js`
- `src/slashcmd/database.js`
- `src/functions/searchHandler.js`

## En español
[Embeds.es.md](/Documents/Embeds.es.md) – This document is also available in Spanish.