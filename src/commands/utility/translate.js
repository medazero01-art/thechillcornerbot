const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const deepl = require('deepl-node');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('translate')
        .setDescription('Translates text to a target language using DeepL.')
        .addStringOption(option => 
            option.setName('text')
                .setDescription('The text to translate')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('target_lang')
                .setDescription('The target language (e.g., FR, EN, DE, ES)')
                .setRequired(true)),
    async execute(interaction) {
        const text = interaction.options.getString('text');
        const targetLang = interaction.options.getString('target_lang').toUpperCase();
        const apiKey = process.env.DEEPL_API_KEY;

        if (!apiKey || apiKey === 'YOUR_DEEPL_API_KEY_HERE') {
            return interaction.reply({ content: 'DeepL API key is not configured.', ephemeral: true });
        }

        await interaction.deferReply();

        try {
            const translator = new deepl.Translator(apiKey);
            // targetLang must be a valid DeepL target language code
            const result = await translator.translateText(text, null, targetLang);

            const embed = new EmbedBuilder()
                .setColor('#000033')
                .setTitle('DeepL Translation')
                .addFields(
                    { name: 'Source Language', value: result.detectedSourceLang, inline: true },
                    { name: 'Target Language', value: targetLang, inline: true },
                    { name: 'Original Text', value: text },
                    { name: 'Translated Text', value: result.text }
                )
                .setFooter({ text: 'Powered by DeepL' })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error('Error translating text:', error);
            await interaction.editReply('An error occurred during translation. Ensure the language code is valid (e.g., FR, EN-GB, EN-US, ES, DE).');
        }
    },
};
