module.exports = {
	name: 'add',
	alias: ['añadir'],
	inVoiceChannel: true,

	async execute(client, message, args) {
		const string = args.join(' ');
		if (!string) return message.channel.send('❌ | Por favor ingrese la URL de la canción o el nombre para iniciar la búsqueda.');

		try {
			await client.distube.play(message.member.voice.channel, string, {
				member: message.member,
				textChannel: message.channel,
				message,
			});
		} catch (error) {
			console.error('Error al añadir música:', error);
			await message.channel.send('❌ | No pude añadir esa canción. Prueba con otro nombre o enlace.');
		}
	},

};
