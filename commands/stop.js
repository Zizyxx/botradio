module.exports = {
    name: 'stop',
    description: 'Menghentikan radio, tapi bot tetap stay di channel',
    async execute(message, args, client) {
        if (client.audioPlayer) {
            client.audioPlayer.stop();
            return message.reply('⏸️ Radio berhasil dihentikan. Bot akan tetap *stay* di Voice Channel.\n*(Ketik `48leave` jika ingin menyuruh bot keluar)*');
        } else {
            return message.reply('❌ Tidak ada radio yang sedang diputar.');
        }
    }
};