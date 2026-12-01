const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const { test } = require('node:test');

class FakeDisTube {
	constructor(client, options) {
		this.handlers = new Map();
		this.options = options;
	}

	on(name, listener) {
		this.handlers.set(name, listener);
		return this;
	}
}

test('music handler wires DisTube events and responds to playback, search, and errors', async (t) => {
	const originalLoad = Module._load;
	const actualDisTube = originalLoad.call(Module, 'distube', module, false);
	const fakeDisTubeModule = { ...actualDisTube, DisTube: FakeDisTube };
	t.mock.method(Module, '_load', function(request, parent, isMain) {
		if (request === 'distube') return fakeDisTubeModule;
		return originalLoad.call(this, request, parent, isMain);
	});

	const initializeMusic = require('../src/functions/musicHandler');
	const presences = [];
	const client = { user: { setPresence: presence => presences.push(presence) } };
	initializeMusic(client);

	const distube = client.distube;
	assert.ok(distube instanceof FakeDisTube);
	assert.equal(distube.options.plugins.length, 5);
	for (const event of ['playSong', 'addSong', 'addList', 'error', 'searchNoResult', 'searchResult', 'searchCancel', 'searchInvalidAnswer', 'empty', 'finish', 'disconnect', 'ffmpegDebug']) {
		assert.equal(typeof distube.handlers.get(event), 'function', `${event} listener should be registered`);
	}

	const sent = [];
	const queue = {
		volume: 35,
		repeatMode: 1,
		autoplay: true,
		formattedCurrentTime: '0:42',
		voice: { setSelfDeaf: value => sent.push(['selfDeaf', value]) },
		textChannel: { send: async message => { sent.push(message); return { delete: async () => sent.push('deleted') }; } },
	};
	const song = {
		name: 'Test song', url: 'https://example.test/song', thumbnail: 'https://example.test/thumb.png',
		formattedDuration: '3:00', uploader: { name: 'Test artist' },
		user: { username: 'Tester', tag: 'Tester#0001', displayAvatarURL: () => 'https://example.test/user.png', toString: () => '@Tester' },
	};
	t.mock.method(console, 'log', () => {});
	t.mock.method(console, 'warn', () => {});
	t.mock.method(console, 'error', () => {});

	distube.handlers.get('playSong')(queue, song);
	assert.deepEqual(sent[0], ['selfDeaf', false]);
	assert.equal(sent[1].embeds[0].data.title, 'Test song');
	assert.match(presences.at(-1).activities[0].name, /Test song/);

	await distube.handlers.get('addSong')(queue, song);
	assert.equal(sent.at(-1).embeds[0].data.title, 'Test song');
	distube.handlers.get('addList')(queue, song);
	assert.match(sent.at(-1), /Test artist/);

	let searchTimer;
	t.mock.method(global, 'setTimeout', (callback, delay) => {
		searchTimer = { callback, delay };
		return 1;
	});
	const channelMessages = [];
	const searchMessage = {
		author: { username: 'Tester', displayAvatarURL: () => 'https://example.test/user.png' },
		channel: { send: async payload => {
			channelMessages.push(payload);
			return { delete: async () => channelMessages.push('search-deleted') };
		} },
	};
	await distube.handlers.get('searchResult')(searchMessage, [song]);
	assert.match(channelMessages[0].embeds[0].data.description, /Test song/);
	assert.equal(searchTimer.delay, 20000);
	await searchTimer.callback();
	assert.equal(channelMessages.at(-1), 'search-deleted');

	await distube.handlers.get('searchNoResult')(searchMessage, 'missing song');
	await distube.handlers.get('searchCancel')(searchMessage);
	await distube.handlers.get('searchInvalidAnswer')(searchMessage);
	assert.match(channelMessages.at(-3), /missing song/);
	assert.match(channelMessages.at(-2), /Búsqueda cancelada/);
	assert.match(channelMessages.at(-1), /Respuesta Invalida/);

	const queueMessage = { channel: { send: async message => sent.push(message) } };
	distube.handlers.get('empty')(queueMessage);
	assert.match(sent.at(-1), /canal de voz/);

	let errorLog;
	t.mock.method(fs, 'appendFileSync', (file, content) => { errorLog = { file, content }; });
	distube.handlers.get('error')(new Error('provider failed'), queue, song);
	assert.equal(errorLog.file, './logs/error.log');
	assert.match(errorLog.content, /provider failed/);
	assert.match(sent.at(-1).embeds[0].data.description, /provider failed/);

	distube.handlers.get('finish')(queue);
	assert.equal(presences.at(-1).activities[0].name, 'w!help - /help');
	distube.handlers.get('disconnect')(queue);
	assert.equal(presences.at(-1).activities[0].name, 'w!help - /help');
	distube.handlers.get('ffmpegDebug')('debug line');
});
