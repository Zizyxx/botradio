const { getVoiceConnection } = require('@discordjs/voice');

module.exports = {
    name: 'leave',
    description: 'Menyuruh bot keluar sepenuhnya dari Voice Channel',
    async execute(message, args, client) {
        const connection = getVoiceConnection(message.guild.id);

        if (connection) {
            // Hentikan musik jika masih berjalan
            if (client.audioPlayer) {
                client.audioPlayer.stop();
            }
            
            // Putuskan koneksi dari channel
            connection.destroy();
            return message.reply('🛑 Bot telah keluar dari Voice Channel. Sampai jumpa!');
        } else {
            return message.reply('❌ Bot sedang tidak berada di Voice Channel mana pun.');
        }
    }
};
