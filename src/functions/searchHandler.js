const { normalEmbedBuilder } = require('./embedBuilder');

async function searchResult(client, message, results) {
	let i = 0;
	const content = results.map(song =>
		`**${++i}**.) **\`${song.uploader.name}\`** | *${song.name}* - \`[${song.formattedDuration}]\``,
	).join('\n');
	return normalEmbedBuilder(client, message, {
		color: 'Yellow',
		title: '**Elige una de las opciones de abajo.**',
		description: content,
	});
}

async function searchCancel(message) {
	return normalEmbedBuilder(null, message, {
		color: 'Red',
		title: 'Búsqueda cancelada',
		description: '❌ | Búsqueda cancelada (no se recibió respuesta).',
	});
}

async function searchInvalidAnswer(message) {
	return normalEmbedBuilder(null, message, {
		color: 'Red',
		title: 'Respuesta inválida',
		description: '❌ | Respuesta inválida. Búsqueda cancelada.',
	});
}

module.exports = {
	searchResult,
	searchCancel,
	searchInvalidAnswer,
};
