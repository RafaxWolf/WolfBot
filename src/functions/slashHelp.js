const { ApplicationCommandOptionType, EmbedBuilder } = require('discord.js');
const commandsByCategory = require('../data/slash-command-categories.json');

const maxFieldsPerEmbed = 25;
const maxFieldLength = 1024;
const subcommandTypes = [ApplicationCommandOptionType.Subcommand, ApplicationCommandOptionType.SubcommandGroup];
const optionTypeNames = {
	[ApplicationCommandOptionType.String]: 'texto',
	[ApplicationCommandOptionType.Integer]: 'entero',
	[ApplicationCommandOptionType.Boolean]: 'sí/no',
	[ApplicationCommandOptionType.User]: 'usuario',
	[ApplicationCommandOptionType.Channel]: 'canal',
	[ApplicationCommandOptionType.Role]: 'rol',
	[ApplicationCommandOptionType.Mentionable]: 'mención',
	[ApplicationCommandOptionType.Number]: 'número',
	[ApplicationCommandOptionType.Attachment]: 'archivo',
};

const categoryByCommand = {};
for (const [category, commandNames] of Object.entries(commandsByCategory)) {
	for (const commandName of commandNames) categoryByCommand[commandName] = category;
}

function formatOptions(options, depth = 0) {
	const lines = [];
	for (const option of options) {
		const indent = '  '.repeat(depth);

		// Subcommands contain their own options, so keep that hierarchy visible.
		if (subcommandTypes.includes(option.type)) {
			lines.push(`${indent}**${option.name}** — ${option.description}`);
			lines.push(...formatOptions(option.options || [], depth + 1));
			continue;
		}

		const required = option.required ? 'obligatorio' : 'opcional';
		const type = optionTypeNames[option.type];
		const details = [required, type].filter(Boolean).join(', ');
		let line = `${indent}• \`${option.name}\` (${details}) — ${option.description}`;

		if (option.choices?.length) {
			line += ` · Valores: ${option.choices.map(choice => choice.name).join(', ')}`;
		}

		const limits = [
			option.min_value !== undefined && `mín. ${option.min_value}`,
			option.max_value !== undefined && `máx. ${option.max_value}`,
			option.min_length !== undefined && `mín. ${option.min_length} caracteres`,
			option.max_length !== undefined && `máx. ${option.max_length} caracteres`,
		].filter(Boolean);
		if (limits.length) line += ` · ${limits.join(', ')}`;

		lines.push(line);
	}

	return lines;
}

function createCommandField(command) {
	const optionLines = formatOptions(command.options || []);
	const description = `${command.description}\n${optionLines.length ? optionLines.join('\n') : 'Sin opciones.'}`;

	return {
		name: `/${command.name}`,
		value: description.length > maxFieldLength
			? `${description.slice(0, maxFieldLength - 1)}…`
			: description,
	};
}

function createHelpPages(slashCommands) {
	const commandsByActiveCategory = new Map();

	for (const slashCommand of slashCommands) {
		const command = slashCommand.data.toJSON();
		// Commands not listed in the JSON stay available in the help under "Otros".
		const category = categoryByCommand[command.name] || 'Otros';
		if (!commandsByActiveCategory.has(category)) commandsByActiveCategory.set(category, []);
		commandsByActiveCategory.get(category).push(command);
	}

	const categoryOrder = [...Object.keys(commandsByCategory), 'Otros'];
	const activeCategories = categoryOrder.filter(category => commandsByActiveCategory.has(category));
	const pages = [];

	for (const [categoryIndex, category] of activeCategories.entries()) {
		const commands = commandsByActiveCategory.get(category).sort((a, b) => a.name.localeCompare(b.name));
		const categoryPageCount = Math.ceil(commands.length / maxFieldsPerEmbed);

		// Discord allows up to 25 command fields in one embed.
		for (let start = 0; start < commands.length; start += maxFieldsPerEmbed) {
			const pageNumber = Math.floor(start / maxFieldsPerEmbed) + 1;
			const pageCommands = commands.slice(start, start + maxFieldsPerEmbed);
			const embed = new EmbedBuilder()
				.setColor('Aqua')
				.setTitle(`${category}${categoryPageCount > 1 ? ` · ${pageNumber}/${categoryPageCount}` : ''}`)
				.setDescription('Comandos slash disponibles y sus opciones. Los campos marcados como obligatorios deben incluirse.')
				.setFooter({ text: `${categoryIndex + 1} de ${activeCategories.length} categorías` })
				.addFields(pageCommands.map(createCommandField));

			pages.push(embed);
		}
	}

	return pages;
}

module.exports = { createHelpPages };
