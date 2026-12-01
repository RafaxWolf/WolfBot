const { EmbedBuilder } = require('discord.js');

module.exports = {
	customId: 'workshop',
	// Agrega cada menú en un archivo propio y usa como customId el del menú creado.
	async execute(client, interaction) {
		switch (interaction.values[0]) {
		case 'wshome':
			await interaction.update({ content: 'Has seleccionado Home.' });
			break;
		case 'wssearch':
			await interaction.update({ content: 'Has seleccionado Search.' });
			break;
		case 'wsabout': {
			const embed = new EmbedBuilder()
				.setTitle('Sobre la Workshop')
				.setDescription('La Workshop es un sistema creado para que la comunidad comparta sus ideas de objetos.\n\n*(**ATENCIÓN**: La creación de items en la Workshop esta limitado para los **VIP**!)*')
				.setThumbnail('https://i.imgur.com/xTNwaQR.png')
				.setColor('White')
				.setTimestamp();
			await interaction.update({ embeds: [embed], components: [] });
			break;
		}
		}
	},
};
