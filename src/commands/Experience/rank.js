const { AttachmentBuilder } = require('discord.js');
const { RankCardBuilder, Font } = require('canvacord');
const levels = require('../../Schema/xp-schema');
Font.loadDefault();

module.exports = {
	name: 'rank',
	alias: ['nivel'],
	async execute(client, message) {
		if (!message.guild) return message.reply('Este comando solo funciona dentro de un servidor.');

		const user = message.mentions.users.first() || message.author;
		const data = await levels.findOne({ guildID: message.guild.id, userID: user.id });
		if (!data) return message.reply(`❌ | El usuario ${user} no tiene progreso en este servidor.`);

		const members = await levels.find({ guildID: message.guild.id }).sort({ level: -1, xp: -1 });
		const rank = members.findIndex(member => member.userID === user.id) + 1;
		const card = new RankCardBuilder()
			.setAvatar(user.displayAvatarURL({ extension: 'png', size: 256 }))
			.setUsername(user.username)
			.setDisplayName(user.globalName || user.username)
			.setCurrentXP(data.xp)
			.setRequiredXP(data.limit)
			.setLevel(data.level)
			.setRank(rank)
			.setStatus(user.presence?.status || 'online')
			.setStyles({ progressbar: { thumb: { backgroundColor: '#0D6E00' } } });

		const buffer = await card.build({ format: 'png' });
		return message.channel.send({ files: [new AttachmentBuilder(buffer, { name: 'rank.png' })] });
	},
};
