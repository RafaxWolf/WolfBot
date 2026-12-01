# WolfBot

WolfBot es un bot de Discord desarrollado con JavaScript a lo largo de más de cuatro años. Ofrece un conjunto de características para gestionar comunidades de Discord, incluyendo verificación, moderación y comandos personalizables.

***Language***
- 🇪🇸 Español
- [🇺🇸 English](./readme.md)

## Tabla de contenidos
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución del Bot](#ejecución-del-bot)
- [Docker Compose](#docker-compose)
- [FAQ](#faq)
- [Handlers](#handlers)
- [Pruebas](#pruebas)
- [Embeds](#embeds)
- [Autor](#autor)
- [Licencia](#licencia)

## Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/RafaxWolf/WolfBot.git
   cd WolfBot
   ```

2. Instala las dependencias (Node.js >=18 requerido):
   ```bash
   npm install          # o pnpm install
   ```

## Configuración

Crea un archivo `.env` en la raíz del repositorio con las siguientes variables:

```dotenv
CLIENT_ID              = <Bot ID>
GUILD_ID               = <Server ID>
VERIFICATION_CHANNEL   = <Verification Channel ID>
TOKEN                  = "<Bot Token>"

# Conexión a MongoDB Atlas
MONGODB_USER            = "<MongoDB User>"
MONGODB_PASSWD          = "<MongoDB Password>"
```

> **Tip:** Mantén el archivo `.env` fuera del control de versiones añadiéndolo a `.gitignore`.

## Ejecución del Bot

### Modo desarrollo

```bash
npm run dev
```

### Modo producción

```bash
npm start
```

## Docker Compose

El repositorio incluye un `Dockerfile` y un `docker-compose.yml`. Construyen una imagen para el bot y arrancan un contenedor de MongoDB.

```bash
# Construir la imagen y arrancar ambos servicios
docker compose up --build
```

Si solo quieres reconstruir la imagen del bot sin tocar la base de datos:

```bash
docker compose up --build --no-deps wolfbot-backend
```

---

## FAQ

**Q: ¿Dónde puedo usar este bot?**

A: El bot está destinado para uso en mi servidor oficial de Discord: [The Hidden Wolf's](https://discord.gg/qPytEmwCSP).

**Q: ¿Es este código privado?**

A: El código es de código abierto. Siéntete libre de usarlo como punto de partida, pero evita copiarlo de manera indiscriminada.

**Q: ¿Cómo puedo contribuir?**

A: Puedes contribuir a través del repositorio oficial de Github: [WolfBot Open-Source](https://github.com/RafaxWolf/WolfBot-Open-Source).

---

## Handlers

Los handlers fuente de WolfBot viven en `src/`; `npm run build` los copia a `build/` para producción.

### Comandos de prefijo

- **Ubicación:** `src/commands/<Categoría>/`
- **Formato del archivo:** Cualquier `.js` que exporte un objeto con las siguientes claves:
  - `name` (cadena)
  - `alias` (array de cadenas, opcional)
  - `execute(client, message, args)` (función)
- **Ejemplo (`ping.js`):**

```js
module.exports = {
  name: "ping",
  alias: ["pong"],
  execute(client, message, args) {
    message.channel.send("Pong!");
  }
};
```

### Comandos slash

- **Ubicación:** `src/slashcmd/`
- **Formato del archivo:** Cualquier `.js` que exporte un objeto con:
  - `data` – una instancia de `SlashCommandBuilder` que describe el comando
  - `run(client, interaction)` – función asíncrona que maneja el comando
- **Ejemplo (`ping.js`):**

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

### Eventos

- **Ubicación:** `src/events/`
- **Formato del archivo:** Cualquier `.js` que exporte un objeto con:
  - `name` (nombre del evento, ej. `ready`)
  - `execute(client)` – función que se llama cuando ocurre el evento
- **Ejemplo (`ready.js`):**

```js
module.exports = {
  name: "ready",
  execute(client) {
    console.log(`Logged in as ${client.user.tag}`);
  }
};
```

### Esquemas

- **Ubicación:** `src/Schema/`
- **Formato del archivo:** Cualquier `.js` que exporte un modelo de Mongoose.
- **Ejemplo (`user.js`):**

```js
const { Schema, model } = require("mongoose");

const UserSchema = new Schema({
  guildID: { type: String, required: true },
  userID: { type: String, required: true },
  // añadir más campos según sea necesario
});

module.exports = model("User", UserSchema);
```

---

Para ver las carpetas de handlers y el enrutamiento de interacciones, consulta la [guía de handlers](./Documents/Handler.es.md).

## Pruebas

Ejecuta las pruebas unitarias y de contrato con `npm test`. Usan el runner integrado de Node y están fuera de `src/`, en [`tests/`](./tests/). La [guía de pruebas](./Documents/Testing.es.md) explica qué cubren y sus límites.

## Embeds

Para consultar las opciones y ejemplos de los helpers de embeds, revisa [Embeds.es.md](./Documents/Embeds.es.md).

## Autor

- [@RafaxWolf](https://github.com/rafaxwolf)

## Licencia

Mozilla Public License 2.0 – ver [LICENSE](LICENSE) o [MPL 2.0](https://choosealicense.com/licenses/mpl-2.0/).
