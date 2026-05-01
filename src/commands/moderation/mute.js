const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mute')
        .setDescription('Timeouts a member (native mute).')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('The member to mute')
                .setRequired(true))
        .addIntegerOption(option => 
            option.setName('duration')
                .setDescription('The duration in minutes')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reason')
                .setDescription('The reason for muting'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .setDMPermission(false),
    async execute(interaction) {
        const target = interaction.options.getMember('target');
        const duration = interaction.options.getInteger('duration');
        const reason = interaction.options.getString('reason') ?? 'No reason provided';

        if (!target) {
            return interaction.reply({ content: 'That user is not in this server.', ephemeral: true });
        }

        if (!target.moderatable) {
            return interaction.reply({ content: 'I cannot mute this user.', ephemeral: true });
        }

        try {
            await target.timeout(duration * 60 * 1000, reason);
            
            const embed = new EmbedBuilder()
                .setColor('#FFFF00')
                .setTitle('Member Muted (Timeout)')
                .addFields(
                    { name: 'Target', value: `${target.user.tag} (${target.id})` },
                    { name: 'Duration', value: `${duration} minutes` },
                    { name: 'Moderator', value: interaction.user.tag },
                    { name: 'Reason', value: reason }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'An error occurred while trying to mute the user.', ephemeral: true });
        }
    },
};
