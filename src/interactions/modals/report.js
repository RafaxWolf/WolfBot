const { EmbedBuilder, MessageFlags } = require('discord.js');

module.exports = {
	customId: 'report',
	// Agrega cada formulario en un archivo propio; customId debe coincidir con ModalBuilder.
	async execute(client, interaction) {
		const channel = client.channels.cache.get('1198523701709254656');
		if (!channel) {
			return interaction.reply({ content: 'No se pudo encontrar el canal de reportes.', flags: MessageFlags.Ephemeral });
		}

		const category = interaction.fields.getTextInputValue('category') || 'No Proporcionada';
		const report = interaction.fields.getTextInputValue('bugreport');
		const embed = new EmbedBuilder()
			.setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
			.setColor('DarkRed')
			.setTitle('¡Reporte de Bug!')
			.addFields(
				{ name: '**Categoría**', value: category },
				{ name: '**Reporte**', value: report },
			)
			.setTimestamp();

		await channel.send({ embeds: [embed] });
		await interaction.reply({ content: 'Tu reporte fue enviado.', flags: MessageFlags.Ephemeral });
	},
};
