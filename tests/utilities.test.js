const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');

const getBasePath = require('../src/utils/getBasePath');
const getRandomLine = require('../src/utils/getRandomLine');
const { normalEmbedBuilder, musicEmbedBuilder, verificationEmbedBuilder } = require('../src/functions/embedBuilder');
const { searchResult, searchCancel, searchInvalidAnswer } = require('../src/functions/searchHandler');

test('getBasePath points to source when run from this checkout', () => {
	assert.equal(getBasePath(), './src');
});

test('getRandomLine selects the first and last non-empty line', (t) => {
	const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'wolfbot-lines-'));
	t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
	const file = path.join(directory, 'lines.txt');
	fs.writeFileSync(file, '\nalpha\r\n  \nbeta\n');

	let random = 0;
	t.mock.method(Math, 'random', () => random);
	assert.equal(getRandomLine(file), 'alpha');
	random = 0.999999;
	assert.equal(getRandomLine(file), 'beta');
});

test('getRandomLine handles empty and unreadable files', (t) => {
	const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'wolfbot-lines-'));
	t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
	const file = path.join(directory, 'empty.txt');
	fs.writeFileSync(file, ' \n\r\n');
	t.mock.method(console, 'error', () => {});
	assert.equal(getRandomLine(file), undefined);
	assert.equal(getRandomLine(path.join(directory, 'missing.txt')), null);
});

test('normalEmbedBuilder applies options and optional footer', () => {
	const message = { author: { username: 'Wolf', displayAvatarURL: () => 'https://example.test/avatar.png' } };
	const embed = normalEmbedBuilder(null, message, {
		color: 'Red', title: 'Title', description: 'Description', showFooter: true,
		fields: [{ name: 'Field', value: 'Value' }], timestamp: true,
	});
	const json = embed.toJSON();
	assert.equal(json.title, 'Title');
	assert.equal(json.description, 'Description');
	assert.equal(json.fields[0].name, 'Field');
	assert.equal(json.footer.text, 'Wolf');
	assert.ok(json.timestamp);
});

test('musicEmbedBuilder includes track, requester, and progress details', () => {
	const song = {
		name: 'Track', url: 'https://example.test/track', thumbnail: 'https://example.test/thumb.png',
		formattedDuration: '3:00', uploader: { name: 'Artist' }, user: { username: 'Listener', displayAvatarURL: () => 'https://example.test/listener.png' },
	};
	const queue = { volume: 50, repeatMode: 1, autoplay: true, formattedCurrentTime: '1:00' };
	const embed = musicEmbedBuilder(null, queue, song, { showProgress: true }).toJSON();
	assert.equal(embed.title, 'Track');
	assert.equal(embed.url, song.url);
	assert.match(embed.description, /1:00/);
	assert.match(embed.description, /Volumen: `50%`/);
	assert.match(embed.footer.text, /Listener/);
});

test('verificationEmbedBuilder references the rules channel', () => {
	const embed = verificationEmbedBuilder({ user: { displayAvatarURL: () => 'https://example.test/bot.png' } }, 'terms-channel', {}).toJSON();
	assert.match(embed.description, /<#terms-channel>/);
	assert.equal(embed.footer.icon_url, 'https://example.test/bot.png');
});

test('search embeds preserve the result and cancellation text', async () => {
	const message = { author: { username: 'Tester', displayAvatarURL: () => 'avatar' } };
	const results = [{ uploader: { name: 'Artist' }, name: 'Song', formattedDuration: '2:30' }];
	const result = (await searchResult(null, message, results)).toJSON();
	assert.match(result.title, /Elige/);
	assert.match(result.description, /Song/);
	assert.match(result.description, /2:30/);
	assert.match((await searchCancel(message)).toJSON().description, /Búsqueda cancelada/);
	assert.match((await searchInvalidAnswer(message)).toJSON().description, /Respuesta inválida/);
});
