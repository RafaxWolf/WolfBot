const assert = require('node:assert/strict');
const { test } = require('node:test');

const interactionHandlers = require('../src/functions/interactionHandler');
const interactionCreate = require('../src/events/interactionCreate');
const slashInteractionHandler = require('../src/functions/slashInteractionHandler');

test('interaction loader discovers component handlers by type and custom ID', () => {
	assert.equal(interactionHandlers.buttons.get('verification').customId, 'verification');
	assert.equal(interactionHandlers.selectMenus.get('workshop').customId, 'workshop');
	assert.equal(interactionHandlers.modals.get('report').customId, 'report');
});

test('interaction event routes a select menu to its matching handler', async () => {
	let response;
	const client = { interactionHandlers };
	const interaction = {
		isChatInputCommand: () => false,
		isStringSelectMenu: () => true,
		isButton: () => false,
		isModalSubmit: () => false,
		customId: 'workshop', values: ['wshome'],
		update: async payload => { response = payload; },
	};

	await interactionCreate.execute(client, interaction);
	assert.deepEqual(response, { content: 'Has seleccionado Home.' });
});

test('interaction event routes verification button and replies after assigning role', async () => {
	let assignedRole;
	let response;
	const role = { id: '862054591323570186' };
	const client = { interactionHandlers };
	const interaction = {
		isChatInputCommand: () => false,
		isStringSelectMenu: () => false,
		isButton: () => true,
		isModalSubmit: () => false,
		customId: 'verification',
		member: { roles: { add: async value => { assignedRole = value; } } },
		guild: { roles: { cache: { get: () => role } } },
		reply: async payload => { response = payload; },
	};

	await interactionCreate.execute(client, interaction);
	assert.equal(assignedRole, role);
	assert.match(response.content, /verificado exitosamente/);
});

test('interaction event routes a modal, sends the report, and acknowledges it', async () => {
	let sent;
	let response;
	const channel = { send: async payload => { sent = payload; } };
	const client = { interactionHandlers, channels: { cache: { get: () => channel } } };
	const interaction = {
		isChatInputCommand: () => false,
		isStringSelectMenu: () => false,
		isButton: () => false,
		isModalSubmit: () => true,
		customId: 'report',
		fields: { getTextInputValue: name => ({ category: '', bugreport: 'It broke' })[name] },
		user: { username: 'Tester', displayAvatarURL: () => 'https://example.test/tester.png' },
		reply: async payload => { response = payload; },
	};

	await interactionCreate.execute(client, interaction);
	assert.equal(sent.embeds[0].data.fields[0].value, 'No Proporcionada');
	assert.equal(sent.embeds[0].data.fields[1].value, 'It broke');
	assert.match(response.content, /reporte fue enviado/);
});

test('interaction event routes chat input commands through the slash collection', async () => {
	let response;
	const command = { run: async (client, interaction) => interaction.reply('pong') };
	const client = { slashCommands: new Map([['ping', command]]), interactionHandlers };
	const interaction = {
		isChatInputCommand: () => true,
		commandName: 'ping',
		reply: async payload => { response = payload; },
	};

	await interactionCreate.execute(client, interaction);
	assert.equal(response, 'pong');
});

test('slash dispatcher replies to thrown commands and follows up after an acknowledgement', async (t) => {
	t.mock.method(console, 'error', () => {});
	const error = new Error('failure');
	let response;
	let followUp;
	const failed = { run: async () => { throw error; } };
	const client = { slashCommands: new Map([['failed', failed]]) };
	const initialInteraction = {
		commandName: 'failed', replied: false, deferred: false,
		reply: async payload => { response = payload; },
	};
	await slashInteractionHandler.execute(client, initialInteraction);
	assert.match(response.content, /failure/);

	const acknowledgedInteraction = {
		commandName: 'failed', replied: true, deferred: false,
		followUp: async payload => { followUp = payload; },
	};
	await slashInteractionHandler.execute(client, acknowledgedInteraction);
	assert.match(followUp.content, /failure/);

	assert.equal(await slashInteractionHandler.execute({ slashCommands: new Map() }, { commandName: 'missing' }), undefined);
});
