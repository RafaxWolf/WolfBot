// Router de interacciones: cada tipo se atiende en su propio handler.
const slashCommandsHandler = require('../functions/slashInteractionHandler');

module.exports = {
	name: 'interactionCreate',
	async execute(client, interaction) {
		if (interaction.isChatInputCommand()) return slashCommandsHandler.execute(client, interaction);

		let type;
		if (interaction.isStringSelectMenu()) type = 'selectMenus';
		else if (interaction.isButton()) type = 'buttons';
		else if (interaction.isModalSubmit()) type = 'modals';

		const handler = type && client.interactionHandlers[type]?.get(interaction.customId);
		if (handler) return handler.execute(client, interaction);
	},
};
