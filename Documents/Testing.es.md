# Pruebas

WolfBot usa el runner integrado de Node.js (`node:test`) y `node:assert/strict`. Las pruebas viven en `tests/`, fuera de `src/`, y no necesitan un token de Discord, una conexión activa con Discord ni un servidor MongoDB.

## Ejecutar las pruebas

Ejecuta toda la suite:

```bash
npm test
```

Ejecuta un archivo específico:

```bash
node --test tests/handlers.test.js
```

## Qué cubre cada archivo

| Archivo | Cobertura |
| --- | --- |
| `tests/discovery.test.js` | Contratos de exportación de comandos prefix/slash, exports de eventos y carga de modelos Mongoose |
| `tests/handlers.test.js` | Descubrimiento de handlers, despacho slash y enrutamiento de botones/menús/modales |
| `tests/music.test.js` | Registro de eventos DisTube y respuestas de reproducción, búsqueda, cola y error con el motor simulado |
| `tests/slash-help.test.js` | Categorías de ayuda slash, formato de opciones, truncado de campos y límites de páginas |
| `tests/functions.test.js` | Persistencia de canciones bloqueadas con filesystem simulado, cooldowns, rutas offline/error de base de datos y creación del mensaje de verificación |
| `tests/utilities.test.js` | Selección de líneas aleatorias, ruta base, embeds y embeds de resultados de búsqueda |

Las pruebas llaman los módulos directamente y sustituyen los límites de Discord, DisTube, filesystem, tiempo o base de datos con objetos simples cuando hace falta. La comprobación de contratos carga cada comando mediante los cargadores reales, pero no ejecuta sus acciones.

## Límites

Son pruebas unitarias y de contrato. No se conectan a Discord o MongoDB, no hacen solicitudes HTTP ni a proveedores de música, no prueban permisos en un servidor real ni verifican el comportamiento completo de cada comando. Eso requiere pruebas de integración con un bot/servidor y una base de datos de prueba separados.

Las pruebas usan valores ficticios de Discord y MongoDB dentro del proceso de pruebas para que importar módulos no dependa de las credenciales del `.env` del usuario.
