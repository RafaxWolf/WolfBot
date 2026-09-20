# Handlers

La funcionalidad de WolfBot se divide en **handlers** modulares. Cada tipo de handler vive en una carpeta dedicada y se descubre y carga automáticamente al iniciar el bot (los handlers se `require()`ean al arrancar, no hace falta registrarlos a mano).

## Tipos de handlers

| Handler | Carpeta | Cómo se carga |
| --- | --- | --- |
| Prefix Commands | `src/commands/<Category>/` | Aplanados y cargados en `client.commands` |
| Slash Commands | `src/slashcmd/` | Cargados en `client.slashCommands` y registrados en Discord |
| Events | `src/events/` | Registrados en el cliente al iniciar |
| Schemas | `src/Schema/` | Modelos de Mongoose, requeridos donde se necesiten |

> Info: `src/utils/getBasePath.js` devuelve `./src` en desarrollo y `./build` en producción.

> Cualquier código que lea archivos o configuración del sistema de archivos debería usarlo en lugar de hardcodear una ruta.

## Prefix Commands

- **Ubicación:** `src/commands/<Category>/<name>.js` (solo nivel superior — las subcarpetas no se detectan).
- **Prefijo:** `w!` (así que `w!<name>` ejecuta el comando).
- **Claves exportadas:**

| Clave | Tipo | Requerida | Propósito |
| --- | --- | --- | --- |
| `name` | `string` | Sí | Nombre del comando. |
| `alias` | `array` | No | Otros nombres que también ejecutan el comando. |
| `execute(client, message, args)` | `function` | Sí | Se ejecuta cuando se usa el comando. |

Ejemplo:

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

## Slash Commands

- **Ubicación:** `src/slashcmd/<name>.js` (carpeta plana).
- Los handlers se cargan en `client.slashCommands`; el registro global se hace ejecutando `npm run slash` tras añadir o cambiar un comando slash (no se ejecuta al iniciar).
- **Claves exportadas:**

| Clave | Tipo | Requerida | Propósito |
| --- | --- | --- | --- |
| `data` | `SlashCommandBuilder` | Sí | Describe el comando (nombre, descripción, opciones). |
| `run(client, interaction)` | `function` | Sí | Función asíncrona que maneja el comando. |

Ejemplo básico:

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

- **Ubicación:** `src/events/<name>.js`.
- **Claves exportadas:**

| Clave | Tipo | Requerida | Propósito |
| --- | --- | --- | --- |
| `name` | `string` | Sí | Nombre del evento de Discord (ej. `interactionCreate`). |
| `once` | `boolean` | No | Si es `true`, el listener se ejecuta una sola vez. |
| `execute(client, ...args)` | `function` | Sí | Se llama cuando ocurre el evento. |

Ejemplo:

```js
module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`Logged in as ${client.user.tag}`);
  }
};
```

> Nota: `ready.js` en este repositorio usa el nombre de evento `clientReady`, no `ready`.

---

## Schemas

- **Ubicación:** `src/Schema/` (con `S` mayúscula, archivos con nombres como `*-schema.js`).
- Los esquemas son definiciones de Mongoose `Schema` + `model`, requeridas desde los comandos que las necesitan.

Ejemplo:

```js
const { Schema, model } = require("mongoose")

const name = new Schema({
  guildID: String,
  userID: String
});

module.exports = model('name', name)
```

---

## Cómo agregar un nuevo handler

1. **Crea el archivo** en la carpeta correcta (ver la tabla del inicio).
2. **Sigue la forma de exportación** del ejemplo correspondiente.
3. **Reinicia el bot** (`npm run dev` para hot-reload, o `npm run build` + `npm start` en producción).
4. **Solo en comandos slash:** ejecuta `npm run slash` una vez para registrarlos en Discord.

## Notas de compatibilidad

- Los nombres de los comandos de prefijo se aplanan, así que el archivo debe vivir en una carpeta `commands/<Category>/` de nivel superior para ser descubierto.
- Los comandos slash viven en una sola carpeta plana; un `data.name` duplicado entre dos archivos provoca que uno sobrescriba al otro (ver `decrypt`/`old-decrypt.js`).
- La firma `name`/`alias`/`execute` de los comandos de prefijo y la forma `data`/`run` de los comandos slash se comparan exactamente cuando se cargan los handlers, así que mantén las claves exportadas tal y como se documentan.

## Dónde hay uso real

- Comandos de prefijo: `src/commands/` (ej. `src/commands/Economy/`, `src/commands/Music/`).
- Comandos slash: `src/slashcmd/` (ej. `ping.js`, `database.js`).
- Eventos: `src/events/` (ej. `interactionCreate.js`, `ready.js`).
- Esquemas: `src/Schema/` (ej. `economia-schema.js`, `xp-schema.js`).

## En inglés

[Handler.md](/Documents/Handler.md) – Esta versión está traducida al inglés.