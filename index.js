require('dotenv').config(); // Membaca file .env
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const play = require('play-dl'); // Tambahkan require play-dl di sini

// Inisialisasi client bot dengan intent yang dibutuhkan
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
    ]
});

// Menyimpan daftar command dan audio player agar bisa diakses dari file lain
client.commands = new Collection();
client.audioPlayer = null; 

// Menentukan lokasi folder 'commands'
const commandsPath = path.join(__dirname, 'commands');

// Mengecek apakah folder commands ada, jika tidak, otomatis dibuatkan
if (!fs.existsSync(commandsPath)) {
    fs.mkdirSync(commandsPath);
    console.log("Folder 'commands' berhasil dibuat.");
}

// Membaca semua file berakhiran .js di dalam folder commands
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

// Memasukkan setiap file command ke dalam memori bot
for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    
    // Pastikan format file command sudah benar
    if ('name' in command && 'execute' in command) {
        client.commands.set(command.name, command);
    } else {
        console.warn(`[WARNING] File command di ${filePath} error formatnya.`);
    }
}

// Event ketika bot berhasil menyala
client.once('ready', async () => {
    console.log(`[🟢 ONLINE] Bot ${client.user.tag} sudah siap beroperasi!`);
    console.log(`Prefix perintah yang aktif: ${process.env.PREFIX || '48'}`);

    // ---- SETUP COOKIE YOUTUBE ----
    if (process.env.YOUTUBE_COOKIE) {
        try {
            await play.setToken({
                youtube: {
                    cookie: process.env.YOUTUBE_COOKIE
                }
            });
            console.log('✅ Cookie YouTube berhasil dimuat! Bot aman dari Error 429.');
        } catch (error) {
            console.error('❌ Gagal memuat Cookie YouTube:', error.message);
        }
    } else {
        console.warn('⚠️ YOUTUBE_COOKIE belum diatur di .env! Bot mungkin terkena limit (Error 429).');
    }
});

// Event ketika ada yang mengirim pesan di server
client.on('messageCreate', async message => {
    const prefix = process.env.PREFIX || '48';
    
    // Abaikan pesan jika dari bot lain, lewat DM, atau tidak pakai prefix
    if (!message.guild || message.author.bot || !message.content.startsWith(prefix)) return;

    // Pisahkan tulisan prefix dan ambil nama perintahnya
    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    // Cari file command yang sesuai di folder commands
    const command = client.commands.get(commandName);
    if (!command) return;

    try {
        // Jalankan perintah dari file tersebut
        await command.execute(message, args, client);
    } catch (error) {
        console.error(`Error saat menjalankan perintah '${commandName}':`, error);
        message.reply('❌ Waduh, terjadi kesalahan saat menjalankan perintah tersebut.');
    }
});

// Cek keamanan token dan login ke Discord
if (!process.env.BOT_TOKEN) {
    console.error("[ERROR FATAL] Token bot tidak ditemukan! Cek kembali file .env kamu.");
} else {
    client.login(process.env.BOT_TOKEN);
}