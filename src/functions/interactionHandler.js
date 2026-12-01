const { Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');

const handlersPath = path.join(__dirname, '../interactions');
const interactionHandlers = {};

for (const typeFolder of fs.readdirSync(handlersPath, { withFileTypes: true }).filter(entry => entry.isDirectory())) {
	const type = typeFolder.name;
	const typePath = path.join(handlersPath, type);
	const typeHandlers = new Collection();

	for (const file of fs.readdirSync(typePath).filter(file => file.endsWith('.js'))) {
		const handler = require(path.join(typePath, file));
		typeHandlers.set(handler.customId, handler);
	}

	interactionHandlers[type] = typeHandlers;
}

module.exports = interactionHandlers;
