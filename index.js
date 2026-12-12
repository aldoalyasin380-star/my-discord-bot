require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, PermissionsBitField } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers // Wajib aktif di Discord Developer Portal
  ]
});

const PREFIX = '!';

client.once('ready', () => {
  console.log(`✅ Bot online sebagai ${client.user.tag}`);
  client.user.setActivity('!help | Online 24/7');
});

// Fitur 1: Auto-Welcome Member Baru
client.on('guildMemberAdd', (member) => {
  const channel = member.guild.systemChannel;
  if (!channel) return;
  channel.send(`Halo ${member}, selamat datang di **${member.guild.name}**! 🎉`);
});

// Handler Perintah Chat
client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  // Fitur 2: Menu Bantuan (!help)
  if (command === 'help') {
    const helpEmbed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('Daftar Perintah Bot')
      .addFields(
        { name: '!ping', value: 'Cek kecepatan respons bot' },
        { name: '!server', value: 'Lihat informasi server ini' },
        { name: '!clear <jumlah>', value: 'Hapus pesan (maks 100, khusus Admin/Mod)' }
      );
    return message.reply({ embeds: [helpEmbed] });
  }

  // Fitur 3: Cek Ping & Uptime (!ping)
  if (command === 'ping') {
    const latency = Date.now() - message.createdTimestamp;
    return message.reply(`🏓 Pong! Latency: **${latency}ms** | API: **${Math.round(client.ws.ping)}ms**`);
  }

  // Fitur 4: Info Server (!server)
  if (command === 'server') {
    return message.reply(`📊 **${message.guild.name}** memiliki **${message.guild.memberCount}** member.`);
  }

  // Fitur 5: Hapus Pesan Massal (!clear 10)
  if (command === 'clear') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.reply('❌ Kamu tidak punya izin untuk menghapus pesan.');
    }
    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100) {
      return message.reply('Masukkan angka antara 1 sampai 100. Contoh: `!clear 10`');
    }
    await message.channel.bulkDelete(amount, true);
    const msg = await message.channel.send(`🧹 Berhasil menghapus **${amount}** pesan.`);
    setTimeout(() => msg.delete().catch(() => {}), 3000);
  }
});

client.login(process.env.DISCORD_TOKEN);
