module.exports = {
	name: 'quiereme',
	alias: ['loveMe', 'love-me'],

	execute(client, message, args) {
		message.channel.send(`¡Yo te quiero ${message.author}!`);

	},

};