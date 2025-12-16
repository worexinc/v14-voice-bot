const { Client, GatewayIntentBits, Collection, ActivityType } = require("discord.js");
const { joinVoiceChannel } = require("@discordjs/voice");
const fs = require("fs");
const config = require("./config.json");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.commands = new Collection();
client.voiceConnection = null;

// KOMUTLARI YÜKLE
const commandFiles = fs.readdirSync("./commands").filter(f => f.endsWith(".js"));
for (const file of commandFiles) {
  const command = require(`./commands/${file}`);
  client.commands.set(command.data.name, command);
}

// SES BAĞLANTI FONKSİYONU
client.connectVoice = (guild) => {
  const channel = guild.channels.cache.get(config.voiceChannelId);
  if (!channel) return null;

  client.voiceConnection = joinVoiceChannel({
    channelId: channel.id,
    guildId: guild.id,
    adapterCreator: guild.voiceAdapterCreator
  });

  // OTO YENİDEN BAĞLANMA
  client.voiceConnection.on("stateChange", (_, newState) => {
    if (newState.status === "disconnected") {
      setTimeout(() => {
        client.connectVoice(guild);
      }, 3000);
    }
  });

  return client.voiceConnection;
};

client.once("ready", () => {
  console.log(`${client.user.tag} aktif`);

  client.user.setPresence({
    activities: [{ name: "Shadex🚀Worex Inc", type: ActivityType.Playing }],
    status: "online"
  });
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // OWNER KONTROLÜ
  if (interaction.user.id !== config.ownerId) {
    if (!interaction.replied && !interaction.deferred) {
      return interaction.reply({ content: "❌ Sadece kurucu kullanabilir", ephemeral: true });
    }
    return;
  }

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction, client);
  } catch (err) {
    console.error(err);

    // interaction zaten cevaplandıysa crash olmasın
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("❌ Bir hata oluştu");
    } else {
      await interaction.reply({ content: "❌ Bir hata oluştu", ephemeral: true });
    }
  }
});

client.login(config.token);
