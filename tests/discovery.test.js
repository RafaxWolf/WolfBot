process.env.TOKEN = 'unit-test-token';
process.env.CLIENTID = 'unit-test-client-id';
process.env.VERIFICATION_CHANNEL = 'unit-test-channel';
process.env.TERMS_CHANNEL = 'unit-test-terms';
process.env.MONGODB_USER = 'unit-test-user';
process.env.MONGODB_PASSWD = 'unit-test-password';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const source = path.join(__dirname, '../src');

test('all discovered prefix commands expose the documented contract', (t) => {
	const commandsPath = path.join(source, 'commands');
	const commandFiles = fs.readdirSync(commandsPath, { withFileTypes: true })
		.filter(entry => entry.isDirectory())
		.flatMap(folder => fs.readdirSync(path.join(commandsPath, folder.name))
			.filter(file => file.endsWith('.js'))
			.map(file => path.join(commandsPath, folder.name, file)));
	t.mock.method(console, 'log', () => {});
	const commands = require('../src/functions/commandsHandler');

	assert.ok(commands.size > 0);
	for (const file of commandFiles) {
		const command = require(file);
		const name = command.name;
		assert.equal(typeof name, 'string');
		assert.equal(typeof command.execute, 'function', `${name} must export execute(client, message, args)`);
		if (command.alias !== undefined) assert.ok(Array.isArray(command.alias), `${name}.alias must be an array`);
		assert.ok(commands.has(name), `${name} must be discovered by the prefix command loader`);
	}
});

test('all discovered slash commands expose a builder and run function', (t) => {
	t.mock.method(console, 'log', () => {});
	const slashCommands = require('../src/functions/slashCommandsHandler');
	const slashPath = path.join(source, 'slashcmd');
	const slashFiles = fs.readdirSync(slashPath).filter(file => file.endsWith('.js'));
	assert.ok(slashCommands.size > 0);
	for (const file of slashFiles) {
		const command = require(path.join(slashPath, file));
		const name = command.data.toJSON().name;
		assert.equal(typeof name, 'string', `${file} must define a slash command name`);
		assert.equal(typeof command.run, 'function', `${name} must export run(client, interaction)`);
		assert.ok(slashCommands.has(name), `${name} must be discovered by the slash command loader`);
	}
});

test('all event modules expose a Discord event name and execute function', () => {
	const eventsPath = path.join(source, 'events');
	const files = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
	for (const file of files) {
		const event = require(path.join(eventsPath, file));
		assert.equal(typeof event.name, 'string', `${file} must export name`);
		assert.equal(typeof event.execute, 'function', `${file} must export execute`);
	}
});

test('all Mongoose schemas compile and expose their expected model names', () => {
	const expectedModels = {
		'ban-schema.js': 'bans',
		'economia-schema.js': 'economia',
		'inventory-schema.js': 'inventory',
		'party-schema.js': 'party',
		'warn-schema.js': 'warn',
		'workshop-schema.js': 'workshop',
		'xp-schema.js': 'experience',
	};
	for (const [file, name] of Object.entries(expectedModels)) {
		const model = require(path.join(source, 'Schema', file));
		assert.equal(model.modelName, name);
		assert.ok(model.schema);
	}
});
