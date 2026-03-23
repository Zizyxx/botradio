const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ping',
    description: 'Mengecek kecepatan respon dan latensi bot',
    async execute(message, args, client) {
        const sentMessage = await message.reply('Mengecek ping... 📡');
        const latency = sentMessage.createdTimestamp - message.createdTimestamp;
        const apiLatency = Math.round(client.ws.ping);

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('🏓 Pong!')
            .addFields(
                { name: 'Latensi Bot', value: `${latency}ms`, inline: true },
                { name: 'Latensi Discord API', value: `${apiLatency}ms`, inline: true }
            )
            .setTimestamp();

        await sentMessage.edit({ content: null, embeds: [embed] });
    }
};