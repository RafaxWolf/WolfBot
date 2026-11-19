module.exports = {
	name: 'help',
	devOnly: true,
	execute(client, message) {
		return message.reply('**Comandos de desarrollador**\n`wAuth!help` — muestra esta ayuda\n`wAuth!restart` — reinicia WolfBot mediante Nodemon o el supervisor del proceso.');
	},
};
