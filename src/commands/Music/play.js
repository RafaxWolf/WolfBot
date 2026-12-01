module.exports = {
	name: 'play',
	alias: ['p'],
	inVoiceChannel: true,

	async execute(client, message, args) {
		const string = args.join(' ');
		const queue = client.distube.getQueue(message.guild);

		if (string) {
			const voiceChannel = message.member.voice.channel;
			try {
				await client.distube.play(voiceChannel, string, {
					member: message.member,
					textChannel: message.channel,
					message,
					skip: true,
				});
			} catch (err) {
				console.error(err);
				message.channel.send(`❌ | Ha ocurrido un error al intentart reproducir la cancion:\n${err}`);
			}

		} else if (queue?.paused) {
			queue.resume();
			return message.channel.send('▶️ | Reproduciendo la canción!');

		} else {
			return await message.channel.send('▶️ | No hay ninguna canción en pausa y no hay ninguna Canción en la cola.\n Agrega una Canción con **w!play (Nombre o enlace de la canción)**!');
		}

	},

};
