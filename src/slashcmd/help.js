const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const { createHelpPages } = require('../functions/slashHelp');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('help')
		.setDescription('Para saber sobre los comandos (Slash commands)'),

	async run(client, interaction) {
		const pages = createHelpPages(client.slashCommands.values());
		let page = 0;
		const buttons = () => new ActionRowBuilder().addComponents(
			new ButtonBuilder()
				.setCustomId('slash-help:previous')
				.setLabel('Anterior')
				.setStyle(ButtonStyle.Secondary)
				.setDisabled(page === 0),
			new ButtonBuilder()
				.setCustomId('slash-help:next')
				.setLabel('Siguiente')
				.setStyle(ButtonStyle.Primary)
				.setDisabled(page === pages.length - 1),
		);

		const reply = await interaction.reply({
			embeds: [pages[page]],
			components: [buttons()],
			flags: MessageFlags.Ephemeral,
			fetchReply: true,
		});
		const collector = reply.createMessageComponentCollector({
			filter: component => component.user.id === interaction.user.id,
			time: 180_000,
		});

		collector.on('collect', async component => {
			page = Math.max(0, Math.min(pages.length - 1, page + (component.customId === 'slash-help:next' ? 1 : -1)));
			await component.update({ embeds: [pages[page]], components: [buttons()] });
		});
		collector.on('end', () => reply.edit({ components: [] }).catch(() => {}));
	},
};
