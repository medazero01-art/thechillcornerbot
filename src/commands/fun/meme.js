const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('meme')
        .setDescription('Fetches a random meme from Reddit (r/memes).'),
    async execute(interaction) {
        await interaction.deferReply();
        
        try {
            const response = await axios.get('https://meme-api.com/gimme/memes');
            const data = response.data;

            const embed = new EmbedBuilder()
                .setTitle(data.title)
                .setURL(data.postLink)
                .setImage(data.url)
                .setFooter({ text: `👍 ${data.ups} | From r/${data.subreddit}` });

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error('Error fetching meme:', error);
            await interaction.editReply('Failed to fetch a meme. Please try again later.');
        }
    },
};
