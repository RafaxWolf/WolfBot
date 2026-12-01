const chalk = require('chalk');
const { MessageFlags } = require('discord.js');

module.exports = {
	customId: 'verification',
	// Agrega cada función de botón en un archivo propio de esta carpeta.
	async execute(client, interaction) {
		const member = interaction.member;
		if (!member) return;

		const role = interaction.guild.roles.cache.get('862054591323570186');
		if (!role) return interaction.reply({ content: 'El rol no pudo ser encontrado!', flags: MessageFlags.Ephemeral });

		try {
			await member.roles.add(role);
			await interaction.reply({ content: '¡Te has verificado exitosamente!\nRecuerda seguir las reglas del servidor', flags: MessageFlags.Ephemeral });
		}
		catch (error) {
			console.log(chalk.redBright('[!] Error al asignar el rol [!]'), error);
			if (!interaction.replied && !interaction.deferred) {
				await interaction.reply({ content: 'Hubo un error al intentar asignar el Rol!', flags: MessageFlags.Ephemeral });
			}
		}
	},
};
