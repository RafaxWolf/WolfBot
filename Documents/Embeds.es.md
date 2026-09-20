# Embeds

WolfBot expone un pequeño conjunto de helpers de embeds para que los handlers no tengan que construir cadenas de `EmbedBuilder` a mano en cada ocasión. Todos viven en `src/functions/embedBuilder.js` (y en `build/functions/embedBuilder.js` en builds de producción).

## Builders

| Builder | Propósito |
| --- | --- |
| `normalEmbedBuilder(client, message, options)` | Embed genérico usado por la mayoría de los comandos. |
| `musicEmbedBuilder(client, queue, song, options)` | Embeds del reproductor (canción actual, estado de la cola). |
| `verificationEmbedBuilder(client, termsChannel, options)` | Embed de verificación mostrado en el canal de bienvenida. |

Este documento se centra en `normalEmbedBuilder`, el que usarás con más frecuencia.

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

### Opciones

| Opción | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `color` | `string` | `"White"` | Cualquier nombre de color de Discord (ej. `"Blue"`, `"Red"`, `"Aqua"`) o un valor hex como `"#2f3136"`. |
| `title` | `string` | `"Example"` | Título del embed. |
| `description` | `string` | `"No desc Provided"` | Texto del cuerpo del embed. |
| `showFooter` | `boolean` | `false` | Cuando es `true`, añade un footer con el nombre de usuario y el avatar del autor. |
| `fields` | `Array` | `null` | Entradas opcionales para `addFields()`: `{ name, value, inline }`. |

Devuelve una instancia de `EmbedBuilder` lista para enviar, así que puedes seguir encadenando más métodos sobre ella (`.setTimestamp()`, `.setAuthor()`, `.setURL()`, etc.).

## Ejemplo mínimo

```js
const { normalEmbedBuilder } = require("../functions/embedBuilder")

const embed = normalEmbedBuilder(client, message, {
    color: "Green",
    title: "Bienvenido",
    description: "Gracias por unirte al servidor."
})

message.channel.send({ embeds: [embed] })
```

## Ejemplo con fields

La opción `fields` es opcional y se aplica con `.addFields()`. En comandos slash es útil para mostrar datos en filas:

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

## Usar el footer

```js
const embed = normalEmbedBuilder(client, message, {
    color: "Red",
    title: "Aviso",
    description: "Este mensaje es visible solo para ti.",
    showFooter: true
})
```

Cuando `showFooter` es `true`, el footer muestra `message.author.username`. En un comando slash ese mismo objeto es `interaction.user`, así que pasar la `interaction` como segundo argumento funciona igual.

## Notas de compatibilidad

- El tercer argumento es un **objeto de opciones**. Las llamadas existentes que omiten `fields` no se ven afectadas; `fields` se añade por encima y nunca es obligatorio.
- La función devuelve un embed nuevo en cada llamada, así que es seguro reutilizar el valor devuelto.
- Para los embeds del reproductor de música usa `musicEmbedBuilder`; ya rellena el solicitante, la miniatura, la URL y la línea de estado de la cola.

## Dónde hay uso real

- `build/commands/Music/queue.js` / `src/commands/Music/queue.js`
- `src/functions/musicHandler.js`
- `src/slashcmd/database.js`
- `src/functions/searchHandler.js`

## En inglés

[Embeds.md](/Documents/Embeds.md) – Esta versión está traducida al inglés.