const { 
    joinVoiceChannel, 
    createAudioPlayer, 
    createAudioResource, 
    NoSubscriberBehavior,
    VoiceConnectionStatus,
    entersState,
    StreamType 
} = require('@discordjs/voice');
const { ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, EmbedBuilder } = require('discord.js');
require('ffmpeg-static');

module.exports = {
    name: 'radio',
    description: 'Memunculkan menu pilihan radio dan memutarnya',
    async execute(message, args, client) {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('❌ Kamu harus masuk ke Voice Channel terlebih dahulu!');

        // 1. DAFTAR RADIO MENGGUNAKAN BUILDER (Lebih Aman & Anti Error)
        const option1 = new StringSelectMenuOptionBuilder()
            .setLabel('Gen98.7 FM')
            .setDescription('Suara Musik Terkini')
            .setValue('genfm')
            .setEmoji('📻');

        const option2 = new StringSelectMenuOptionBuilder()
            .setLabel('Mustang88 FM')
            .setDescription('Your Favorite Hits')
            .setValue('mustang') 
            .setEmoji('🎸');

        const option3 = new StringSelectMenuOptionBuilder()
            .setLabel('Jak101 FM')
            .setDescription('Best Music for Your Day')
            .setValue('jakfm') 
            .setEmoji('🏙️');

        const option4 = new StringSelectMenuOptionBuilder()
            .setLabel('Kis95.1 FM')
            .setDescription("Jakarta's Best Soft Rock")
            .setValue('kisfm') 
            .setEmoji('💋');
            
        const option5 = new StringSelectMenuOptionBuilder()
            .setLabel('JKT48Radio')
            .setDescription('JKT48FIGHT!')
            .setValue('jkt48') 
            .setEmoji('🎤');

        const option6 = new StringSelectMenuOptionBuilder()
            .setLabel('iSWARA')
            .setDescription('The Sound of Indonesia')
            .setValue('iswara') 
            .setEmoji('🔉');

        // 2. MEMBUAT TAMPILAN MENU
        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('select_radio')
            .setPlaceholder('Pilih Stasiun Radio...')
            .addOptions(option1, option2, option3, option4, option5);

        const row = new ActionRowBuilder().addComponents(selectMenu);

        const embed = new EmbedBuilder()
            .setColor('#1DB954')
            .setTitle('📻 Radio Menu')
            .setDescription('Silakan pilih stasiun radio dari menu di bawah ini. Kamu bisa menggantinya kapan saja.');

        const menuMessage = await message.reply({ embeds: [embed], components: [row] });

        // 3. MENANGKAP PILIHAN USER
        const filter = i => i.customId === 'select_radio' && i.user.id === message.author.id;
        const collector = message.channel.createMessageComponentCollector({ filter, time: 3600000 });

        collector.on('collect', async interaction => {
            await interaction.deferUpdate();

            const selectedValue = interaction.values[0];
            let streamUrl = '';
            let stationName = '';

            // Menentukan nama stasiun dan URL berdasarkan ID pilihan yang pendek
            if (selectedValue === 'genfm') {
                // MASUKKAN LINK M3U8 GEN FM DI BAWAH INI
                streamUrl = 'https://wz.mari.co.id:1936/web_genfm/genfm/playlist.m3u8'; 
                stationName = 'Gen98.7 FM 📻';

            } else if (selectedValue === 'mustang') {
                // MASUKKAN LINK M3U8 MUSTANG FM DI BAWAH INI
                streamUrl = 'https://wz.mari.co.id:1936/web_mustangfm/mustangfm/playlist.m3u8';
                stationName = 'Mustang88 FM 🎸';

            } else if (selectedValue === 'jakfm') {
                // MASUKKAN LINK M3U8 JAK FM DI BAWAH INI
                streamUrl = 'https://wz.mari.co.id:1936/web_jakfm/jakfm/playlist.m3u8';
                stationName = 'Jak101 FM 🏙️';

            } else if (selectedValue === 'kisfm') {
                // MASUKKAN LINK M3U8 KIS FM DI BAWAH INI
                streamUrl = 'https://wz.mari.co.id:1936/web_kisfm/kisfm/playlist.m3u8';
                stationName = 'Kis95.1 FM 💖';

            } else if (selectedValue === 'jkt48') {
                // MASUKKAN LINK MP3 JKT48RADIO DI BAWAH INI
                streamUrl = 'https://az.azurafree.eu:8010/radio.mp3?1774021065559';
                stationName = 'JKT48Radio 🎤';

            } else if (selectedValue === 'iswara') {
                // MASUKKAN LINK M3U8 KIS FM DI BAWAH INI
                streamUrl = 'https://stream.radiojar.com/4ywdgup3bnzuv';
                stationName = 'iSWARA🔉';
                
            }  else {
                // SISTEM PENGAMAN: Jika user mengeklik menu versi lama
                return interaction.followUp({ content: '❌ Menu ini sudah kadaluarsa! Silakan ketik perintah play lagi untuk memunculkan menu baru.', ephemeral: true });
            }

            try {
                const connection = joinVoiceChannel({
                    channelId: voiceChannel.id,
                    guildId: message.guild.id,
                    adapterCreator: message.guild.voiceAdapterCreator,
                });

                connection.on(VoiceConnectionStatus.Disconnected, async () => {
                    try {
                        await Promise.race([
                            entersState(connection, VoiceConnectionStatus.Signalling, 5_000),
                            entersState(connection, VoiceConnectionStatus.Connecting, 5_000),
                        ]);
                    } catch (error) {
                        connection.destroy();
                    }
                });

                if (!client.audioPlayer) {
                    client.audioPlayer = createAudioPlayer({
                        behaviors: { noSubscriber: NoSubscriberBehavior.Play },
                    });
                    client.audioPlayer.on('error', error => console.error('Error Audio Player:', error.message));
                }

                const resource = createAudioResource(streamUrl, {
                    inputType: StreamType.Arbitrary, // Anti Hang
                });

                client.audioPlayer.play(resource);
                connection.subscribe(client.audioPlayer);

                // Update teks di pesan agar user tahu radio apa yang sedang main
                const updatedEmbed = EmbedBuilder.from(embed)
                    .setDescription(`▶️ Sedang memutar: **${stationName}**\n*(Kamu masih bisa mengganti stasiun dari menu di bawah)*`)
                    .setColor('#0099ff');

                await menuMessage.edit({ embeds: [updatedEmbed] });

            } catch (error) {
                console.error('Error Play:', error);
                interaction.followUp({ content: '❌ Terjadi kesalahan saat memutar radio.', ephemeral: true });
            }
        });

        collector.on('end', () => {
            selectMenu.setDisabled(true);
            const disabledRow = new ActionRowBuilder().addComponents(selectMenu);
            menuMessage.edit({ components: [disabledRow] }).catch(() => {});
        });
    }
};