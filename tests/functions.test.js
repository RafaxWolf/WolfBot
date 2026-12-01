const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const bannedSongsFile = path.join(__dirname, '../src/bannedsongs.json');
const bannedSongs = require('../src/functions/banHandler');
const cooldownHandler = require('../src/functions/cooldownHandler');

process.env.TOKEN = 'unit-test-token';
process.env.CLIENTID = 'unit-test-client-id';
process.env.VERIFICATION_CHANNEL = 'unit-test-channel';
process.env.TERMS_CHANNEL = 'unit-test-terms';
process.env.MONGODB_USER = 'unit-test-user';
process.env.MONGODB_PASSWD = 'unit-test-password';

const databaseManager = require('../src/functions/databaseManager');
const { createVerificationMessage } = require('../src/functions/verificationHandler');

test('banned song list adds once, checks, lists, and removes entries', (t) => {
	let data = { songs: [] };
	const originalRead = fs.readFileSync.bind(fs);
	const originalWrite = fs.writeFileSync.bind(fs);
	t.mock.method(fs, 'readFileSync', (file, ...args) => file === bannedSongsFile ? JSON.stringify(data) : originalRead(file, ...args));
	t.mock.method(fs, 'writeFileSync', (file, contents, ...args) => {
		if (file === bannedSongsFile) data = JSON.parse(contents);
		else originalWrite(file, contents, ...args);
	});

	assert.equal(bannedSongs.addBan('song-a'), true);
	assert.equal(bannedSongs.addBan('song-a'), false);
	assert.equal(bannedSongs.isBanned('song-a'), true);
	assert.deepEqual(bannedSongs.listBans(), ['song-a']);
	assert.equal(bannedSongs.removeBan('song-a'), true);
	assert.equal(bannedSongs.removeBan('song-a'), false);
	assert.deepEqual(data.songs, []);
});

test('cooldowns persist between calls and expire after five seconds', (t) => {
	let now = 1000;
	const replies = [];
	const scheduled = [];
	t.mock.method(Date, 'now', () => now);
	t.mock.method(global, 'setTimeout', (callback, delay) => {
		scheduled.push({ callback, delay });
		return scheduled.length;
	});
	const message = { author: { id: 'test-user' }, reply: response => replies.push(response) };

	cooldownHandler(null, message, 'test-cooldown');
	now += 1000;
	cooldownHandler(null, message, 'test-cooldown');
	assert.equal(replies.length, 1);
	assert.match(replies[0].content, /4\.0 segundos/);
	assert.equal(scheduled[0].delay, 5000);

	now = 6000;
	cooldownHandler(null, message, 'test-cooldown');
	scheduled[0].callback();
	now += 1;
	cooldownHandler(null, message, 'test-cooldown');
	assert.equal(replies.length, 2);
});

test('database manager reports offline state and rejects unknown database names', async () => {
	assert.equal(databaseManager.getCurrentDB(), null);
	assert.equal(databaseManager.getCurrentLabel(), 'Sin conexión');
	assert.deepEqual(databaseManager.getStatus(), {
		name: null, label: 'Sin conexión', readyState: 0, readyText: 'Desconectado', dbName: null, hosts: [],
	});
	assert.equal((await databaseManager.healthCheck('missing')).ok, false);
	assert.equal((await databaseManager.pingCurrent()).ok, false);
	await assert.rejects(databaseManager.connectTo('missing'), /no está configurada/);
});

test('verification message sends its button and saves the message ID', async (t) => {
	const directory = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'wolfbot-verification-'));
	t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
	const file = path.join(directory, 'message.json');
	const sent = [];
	const channel = { send: async payload => { sent.push(payload); return { id: 'message-id' }; } };
	const client = { user: { displayAvatarURL: () => 'https://example.test/bot.png' } };
	t.mock.method(console, 'log', () => {});

	await createVerificationMessage(client, channel, 'rules-channel', file);
	assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).verificationMessageID, 'message-id');
	assert.match(sent[0].embeds[0].data.description, /<#rules-channel>/);
	assert.equal(sent[0].components[0].components[0].data.custom_id, 'verification');
});
