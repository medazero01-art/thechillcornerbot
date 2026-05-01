const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Bulk deletes messages in the current channel.')
        .addIntegerOption(option => 
            option.setName('amount')
                .setDescription('Amount of messages to delete (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .setDMPermission(false),
    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');

        try {
            const deleted = await interaction.channel.bulkDelete(amount, true);
            
            await interaction.reply({ 
                content: `Successfully deleted ${deleted.size} messages.`, 
                ephemeral: true 
            });
        } catch (error) {
            console.error(error);
            await interaction.reply({ 
                content: 'An error occurred while trying to clear messages. Note that messages older than 14 days cannot be bulk deleted.', 
                ephemeral: true 
            });
        }
    },
};
