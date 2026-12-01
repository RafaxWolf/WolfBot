# Handlers

WolfBot separa su funcionalidad en **handlers** modulares. Los comandos y eventos se cargan al iniciar; los handlers de botones, menús y modales se descubren en sus carpetas y se enrutan desde `src/events/interactionCreate.js`.

***Language***
- 🇪🇸 Español
- [🇺🇸 English](./Handler.md)

## Tipos de handlers

| Handler | Carpeta | Cómo se carga |
| --- | --- | --- |
| Prefix Commands | `src/commands/<Category>/` | Aplanados y cargados en `client.commands` |
| Slash Commands | `src/slashcmd/` | Cargados en `client.slashCommands` y registrados en Discord |
| Events | `src/events/` | Registrados en el cliente al iniciar |
| Interaction Handlers | `src/interactions/<tipo>/` | Enrutados por `interactionCreate` |
| Schemas | `src/Schema/` | Modelos de Mongoose, requeridos donde se necesiten |

> Info: `src/utils/getBasePath.js` devuelve `./src` en desarrollo y `./build` en producción.

> Cualquier código que lea archivos o configuración del sistema de archivos debería usarlo en lugar de hardcodear una ruta.

## Handlers de interacciones

`src/events/interactionCreate.js` identifica el tipo de interacción y delega a un handler dedicado:

| Tipo | Carpeta | Ejemplo actual |
| --- | --- | --- |
| Slash commands | `src/slashcmd/<nombre>.js` | `slashInteractionHandler` busca el comando en `client.slashCommands` y ejecuta `run` |
| Menús de selección | `src/interactions/selectMenus/<función>.js` | `workshop.js` atiende el menú `workshop` |
| Botones | `src/interactions/buttons/<función>.js` | `verification.js` atiende el botón `verification` |
| Modales | `src/interactions/modals/<función>.js` | `report.js` atiende el formulario `report` |

### Crear un handler para una interacción

1. Para un botón, menú o modal existente, crea un archivo propio en su carpeta: por ejemplo `src/interactions/buttons/saludo.js`.
2. Exporta `{ customId, execute(client, interaction) }`. El `customId` debe coincidir con el del componente; el cargador `src/functions/interactionHandler.js` descubre los archivos al iniciar.
3. Implementa la acción en `execute`. No hace falta editar el evento ni el cargador para agregar otra función del mismo tipo.
4. En el componente que inicia la interacción, usa el mismo ID con `setCustomId('saludo')` (o `ModalBuilder#setCustomId('saludo')` para un modal).
5. Si agregas un tipo nuevo de interacción de Discord, crea su carpeta bajo `src/interactions/` y agrega su comprobador en `src/events/interactionCreate.js`; el cargador descubre la carpeta automáticamente.

Ejemplo mínimo de handler de botón:

```js
module.exports = {
  customId: 'mi-id',
  async execute(client, interaction) {
    await interaction.reply('¡Botón recibido!');
  }
};
```

Cada archivo representa una función concreta, igual que cada comando de prefijo tiene su propio archivo dentro de una categoría.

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
