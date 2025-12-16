const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Bot gecikmesi"),

  async execute(interaction, client) {
    interaction.reply(`🏓 Ping: ${client.ws.ping} ms`);
  }
};
