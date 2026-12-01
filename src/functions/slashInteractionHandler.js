const { MessageFlags } = require('discord.js');

module.exports = {
	// Los comandos slash individuales viven en src/slashcmd/<nombre>.js.
	async execute(client, interaction) {
		const command = client.slashCommands.get(interaction.commandName);
		if (!command) return;

		try {
			await command.run(client, interaction);
		}
		catch (error) {
			console.error(error);
			const response = { content: `**Error**: \`${error}\``, flags: MessageFlags.Ephemeral };
			if (interaction.replied || interaction.deferred) await interaction.followUp(response);
			else await interaction.reply(response);
		}
	},
};
