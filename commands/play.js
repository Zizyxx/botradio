const { joinVoiceChannel, createAudioPlayer, createAudioResource, NoSubscriberBehavior, AudioPlayerStatus } = require('@discordjs/voice');
const play = require('play-dl');

module.exports = {
    name: 'play',
    description: 'Memutar musik dengan sistem Anti-Blokir & Stabil (YouTube + SoundCloud)',
    
    async execute(message, args, client) {
        const voiceChannel = message.member?.voice?.channel;
        if (!voiceChannel) {
            return message.reply('❌ Kamu harus masuk ke Voice Channel terlebih dahulu!');
        }

        const query = args.join(' ');
        if (!query) {
            return message.reply('❌ Berikan judul lagu! Contoh: `\\play lany xxl`');
        }

        const waitMessage = await message.reply('🔍 Sedang mengusahakan lagu terbaik untukmu...');

        let videoUrl = "";
        let videoTitle = "";
        let stream;
        let platform = "YouTube";

        try {
            console.log(`\n[PLAY] Memproses permintaan: "${query}"`);

            // --- FUNGSI INTERNAL UNTUK STREAMING DENGAN BUFFER TINGGI ---
            const getStream = async (url) => {
                return await play.stream(url, { 
                    quality: 2, 
                    seek: 0,
                    // Buffer besar (32MB) agar lagu tidak terputus di detik ke-10
                    highWaterMark: 1 << 25 
                });
            };

            // ==========================================
            // TAHAP 1: COBA YOUTUBE
            // ==========================================
            try {
                console.log("[PLAY] Jalur 1: Mencoba YouTube...");
                const ytType = await play.validate(query);
                
                if (ytType === 'yt_video') {
                    const info = await play.video_basic_info(query);
                    videoUrl = info.video_details.url;
                    videoTitle = info.video_details.title;
                } else {
                    // Cari 1 hasil teratas
                    const searchResult = await play.search(query, { limit: 1 });
                    if (!searchResult || searchResult.length === 0) throw new Error("Kosong");
                    videoUrl = searchResult[0].url;
                    videoTitle = searchResult[0].title;
                }

                stream = await getStream(videoUrl);
                console.log("[PLAY] ✅ YouTube Berhasil.");

            } catch (ytError) {
                console.log(`[PLAY] ⚠️ YouTube Gagal: ${ytError.message}. Pindah ke Jalur Cadangan...`);

                // ==========================================
                // TAHAP 2: PINDAH KE SOUNDCLOUD (AKURASI TINGGI)
                // ==========================================
                try {
                    console.log("[PLAY] Jalur 2: Mencoba SoundCloud...");
                    platform = "SoundCloud";

                    // Pastikan Client ID SoundCloud aktif
                    const scID = await play.getFreeClientID();
                    await play.setToken({ soundcloud: { client_id: scID } });

                    // Gunakan query murni dari user agar pencarian SoundCloud lebih akurat
                    const scResult = await play.search(query, { 
                        source: { soundcloud: 'tracks' }, 
                        limit: 1 
                    });

                    if (scResult.length > 0) {
                        videoUrl = scResult[0].url;
                        videoTitle = scResult[0].name; // SoundCloud pakai .name untuk judul
                        stream = await getStream(videoUrl);
                        console.log("[PLAY] ✅ SoundCloud Berhasil.");
                    } else {
                        throw new Error("SoundCloud Kosong");
                    }

                } catch (scError) {
                    console.log(`[PLAY] ⚠️ SoundCloud Gagal: ${scError.message}. Mencoba Jalur Terakhir...`);

                    // ==========================================
                    // TAHAP 3: YOUTUBE VERSI LIRIK (LAST RESORT)
                    // ==========================================
                    platform = "YouTube (Lyrics)";
                    const lyricsResult = await play.search(`${query} lyrics audio`, { limit: 1 });
                    if (!lyricsResult || lyricsResult.length === 0) throw new Error("Buntu");

                    videoUrl = lyricsResult[0].url;
                    videoTitle = lyricsResult[0].title;
                    stream = await getStream(videoUrl);
                }
            }

            // --- PROSES PEMUTARAN ---
            const resource = createAudioResource(stream.stream, { 
                inputType: stream.type,
                inlineVolume: true 
            });

            if (!client.audioPlayer) {
                client.audioPlayer = createAudioPlayer({
                    behaviors: { noSubscriber: NoSubscriberBehavior.Play }
                });
            }

            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: message.guild.id,
                adapterCreator: message.guild.voiceAdapterCreator,
            });

            client.audioPlayer.play(resource);
            connection.subscribe(client.audioPlayer);

            await waitMessage.edit(`🎶 **Sedang Memutar:** \`${videoTitle}\`\n📡 **Streaming:** ${platform}\n`).catch(() => null);

            // Listener status
            client.audioPlayer.removeAllListeners(AudioPlayerStatus.Idle);
            client.audioPlayer.on(AudioPlayerStatus.Idle, () => {
                console.log("[BOT] Lagu selesai diputar sepenuhnya.");
            });

            client.audioPlayer.removeAllListeners('error');
            client.audioPlayer.on('error', error => {
                console.error(`❌ Error pada Audio Player:`, error.message);
                message.channel.send("⚠️ Waduh, koneksi ke penyedia lagu terputus. Coba putar lagi ya.");
            });

        } catch (error) {
            console.error('\n[PLAY] 🚨 ERROR TOTAL:', error);
            waitMessage.edit(`❌ Waduh, semua jalur gagal. YouTube dan SoundCloud benar-benar sedang memblokir akses bot. Coba judul lagu lain!`).catch(() => null);
        }
    },
};