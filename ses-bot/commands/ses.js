const { SlashCommandBuilder } = require("discord.js");
const { getVoiceConnection } = require("@discordjs/voice");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ses")
    .setDescription("Botu ses kanalına sokar veya çıkarır")
    .addStringOption(o =>
      o.setName("islem")
        .setDescription("gir / cik")
        .setRequired(true)
        .addChoices(
          { name: "gir", value: "gir" },
          { name: "çık", value: "cik" }
        )
    ),

  async execute(interaction, client) {
    const islem = interaction.options.getString("islem");

    if (islem === "gir") {
      if (client.voiceConnection)
        return interaction.reply({ content: "Zaten seste", ephemeral: true });

      const conn = client.connectVoice(interaction.guild);
      if (!conn)
        return interaction.reply({ content: "Ses kanalı bulunamadı", ephemeral: true });

      return interaction.reply("🔊 Ses kanalına girdim");
    }

    if (islem === "cik") {
      const conn = getVoiceConnection(interaction.guild.id);
      if (!conn)
        return interaction.reply({ content: "Seste değilim", ephemeral: true });

      conn.destroy();
      client.voiceConnection = null;
      return interaction.reply("👋 Ses kanalından çıktım");
    }
  }
};
