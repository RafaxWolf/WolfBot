const assert = require('node:assert/strict');
const { ApplicationCommandOptionType } = require('discord.js');
const { test } = require('node:test');

const { createHelpPages } = require('../src/functions/slashHelp');

const command = (name, options = [], description = `Description for ${name}`) => ({
	data: { toJSON: () => ({ name, description, options }) },
});

test('help groups and sorts listed commands by category', () => {
	const pages = createHelpPages([command('version'), command('ping'), command('not-listed')]);
	assert.equal(pages.length, 2);
	assert.equal(pages[0].data.title, 'Información');
	assert.deepEqual(pages[0].data.fields.map(field => field.name), ['/ping', '/version']);
	assert.equal(pages[1].data.title, 'Otros');
	assert.equal(pages[1].data.fields[0].name, '/not-listed');
});

test('help formats nested options, choices, required state, and value bounds', () => {
	const options = [{
		type: ApplicationCommandOptionType.Subcommand,
		name: 'lookup', description: 'Find something',
		options: [{
			type: ApplicationCommandOptionType.String,
			name: 'query', description: 'Search text', required: true,
			choices: [{ name: 'One', value: 'one' }], min_length: 2, max_length: 20,
		}],
	}];
	const pages = createHelpPages([command('lookup-test', options)]);
	const field = pages[0].data.fields[0];
	assert.match(field.value, /\*\*lookup\*\* — Find something/);
	assert.match(field.value, /`query` \(obligatorio, texto\)/);
	assert.match(field.value, /Valores: One/);
	assert.match(field.value, /mín\. 2 caracteres, máx\. 20 caracteres/);
});

test('help splits categories at Discord field limits and truncates oversized fields', () => {
	const commands = Array.from({ length: 26 }, (_, index) => command(`extra-${index}`, [], 'd'.repeat(1100)));
	const pages = createHelpPages(commands);
	assert.equal(pages.length, 2);
	assert.equal(pages[0].data.fields.length, 25);
	assert.equal(pages[1].data.fields.length, 1);
	assert.equal(pages[0].data.title, 'Otros · 1/2');
	assert.equal(pages[1].data.title, 'Otros · 2/2');
	assert.equal(pages[0].data.fields[0].value.length, 1024);
	assert.ok(pages[0].data.fields[0].value.endsWith('…'));
});
