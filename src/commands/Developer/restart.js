module.exports = {
	name: 'restart',
	devOnly: true,
	async execute(client, message) {
		await message.reply('Reiniciando WolfBot…');
		setTimeout(() => {
			if (process.env.WOLFBOT_RESTART_WITH_NODEMON === '1') {
				return process.kill(process.ppid, 'SIGHUP');
			}
			process.exit(1);
		}, 500);
	},
};
