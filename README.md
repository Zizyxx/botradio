# BotRadio

[![Node.js Version](https://img.shields.io/badge/node.js-16.x+-green.svg)](https://nodejs.org/)
[![Discord.js](https://img.shields.io/badge/library-discord.js-5865F2.svg)](https://discord.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A high-performance Discord bot built with Node.js specifically for streaming live radio stations. Designed for stability, low latency, and crystal-clear audio quality.

## ✨ Key Features
* **Live Streaming:** Supports various online radio stream formats (MP3, AAC, etc.).
* **Stable Voice Connection:** Optimized for long-term streaming in voice channels.
* **Slash Command Integration:** Modern, easy-to-use Discord interaction.
* **Audio Processing:** Powered by Discord's latest voice gateway for high-fidelity sound.
* **Auto-Reconnect:** Designed to handle network fluctuations and maintain the stream.

## 🛠️ Tech Stack
* **Runtime:** Node.js
* **Library:** [discord.js](https://discord.js.org/)
* **Audio Engine:** [@discordjs/voice](https://github.com/discordjs/voice)
* **Stream Handling:** FFmpeg & Prism-media

## 📦 Prerequisites
Before running the bot, ensure you have **FFmpeg** installed on your system:
* **Linux:** `sudo apt install ffmpeg`
* **Windows:** Download from [ffmpeg.org](https://ffmpeg.org/download.html) and add to System PATH.

## 🚀 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Zizyxx/botradio.git](https://github.com/Zizyxx/botradio.git)
   cd botradio
