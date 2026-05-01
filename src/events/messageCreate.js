const { Events } = require('discord.js');

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        // Ignore bots
        if (message.author.bot) return;

        // Check if message is in the gallery channel
        if (message.channelId !== process.env.GALLERY_CHANNEL_ID) return;

        // Regex to check for URLs
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        
        const hasAttachment = message.attachments.size > 0;
        const hasUrl = urlRegex.test(message.content);

        if (!hasAttachment && !hasUrl) {
            try {
                // Delete the message
                await message.delete();

                // Send an ephemeral-style warning via DM
                await message.author.send(`On a dit pas de messages dans gallerie 😃`).catch(() => {
                    console.log(`Could not send DM to ${message.author.tag}. They might have DMs disabled.`);
                });
            } catch (error) {
                console.error('Error handling gallery guard:', error);
            }
        }
    },
};
