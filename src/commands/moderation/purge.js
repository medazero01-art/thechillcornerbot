const { 
    SlashCommandBuilder, 
    PermissionFlagsBits, 
    ChannelSelectMenuBuilder, 
    StringSelectMenuBuilder, 
    ButtonBuilder, 
    ActionRowBuilder, 
    ButtonStyle, 
    ChannelType, 
    ComponentType,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Guided menu to purge specific types of messages.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .setDMPermission(false),
    async execute(interaction) {
        let selectedChannelId = null;
        let selectedType = null;
        let amount = 0;

        // Step 1: Channel Selector
        const channelSelect = new ChannelSelectMenuBuilder()
            .setCustomId('purge_channel')
            .setPlaceholder('Sélectionne un salon...')
            .addChannelTypes(ChannelType.GuildText);

        const row1 = new ActionRowBuilder().addComponents(channelSelect);

        const response = await interaction.reply({
            content: '### Step 1: Choisis le salon à nettoyer',
            components: [row1],
            ephemeral: true
        });

        // General collector for all steps
        const generalCollector = response.createMessageComponentCollector({
            filter: (ci) => ci.user.id === interaction.user.id,
            time: 60000
        });

        generalCollector.on('collect', async (i) => {
            try {
                if (i.customId === 'purge_channel') {
                    selectedChannelId = i.values[0];
                    
                    // Step 2: Message Type Selector
                    const typeSelect = new StringSelectMenuBuilder()
                        .setCustomId('purge_type')
                        .setPlaceholder('Type de messages à supprimer...')
                        .addOptions([
                            { label: 'Images', description: 'Messages avec images seulement', value: 'images', emoji: '🖼️' },
                            { label: 'Links', description: 'Messages avec URLs seulement', value: 'links', emoji: '🔗' },
                            { label: 'Bots', description: 'Messages envoyés par des bots', value: 'bots', emoji: '🤖' },
                            { label: 'Text', description: 'Messages sans images ni liens', value: 'text', emoji: '📝' },
                            { label: 'All', description: 'Tous les messages', value: 'all', emoji: '🧹' },
                        ]);

                    const row2 = new ActionRowBuilder().addComponents(typeSelect);

                    await i.update({
                        content: `### Step 2: Quel type de messages dans <#${selectedChannelId}> ?`,
                        components: [row2]
                    });
                } else if (i.customId === 'purge_type') {
                    selectedType = i.values[0];

                    // Step 3: Amount Input (Buttons)
                    const buttons = [
                        new ButtonBuilder().setCustomId('amt_10').setLabel('10').setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder().setCustomId('amt_25').setLabel('25').setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder().setCustomId('amt_50').setLabel('50').setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder().setCustomId('amt_100').setLabel('100').setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder().setCustomId('amt_custom').setLabel('Custom').setStyle(ButtonStyle.Primary),
                    ];

                    const row3 = new ActionRowBuilder().addComponents(buttons);

                    await i.update({
                        content: `### Step 3: Combien de messages de type \`${selectedType}\` ?`,
                        components: [row3]
                    });
                } else if (i.customId.startsWith('amt_')) {
                    if (i.customId === 'amt_custom') {
                        // Modal for custom amount
                        const modal = new ModalBuilder()
                            .setCustomId('purge_modal')
                            .setTitle('Purge Custom Amount');

                        const amountInput = new TextInputBuilder()
                            .setCustomId('custom_amount')
                            .setLabel('Nombre de messages (1-500)')
                            .setStyle(TextInputStyle.Short)
                            .setMinLength(1)
                            .setMaxLength(3)
                            .setPlaceholder('Ex: 150')
                            .setRequired(true);

                        modal.addComponents(new ActionRowBuilder().addComponents(amountInput));

                        await i.showModal(modal);

                        // Wait for modal submission
                        const submitted = await i.awaitModalSubmit({
                            time: 60000,
                            filter: (mi) => mi.customId === 'purge_modal' && mi.user.id === interaction.user.id,
                        }).catch(() => null);

                        if (submitted) {
                            const val = parseInt(submitted.fields.getTextInputValue('custom_amount'));
                            if (isNaN(val) || val < 1 || val > 500) {
                                return submitted.reply({ content: 'Nombre invalide. Doit être entre 1 et 500.', ephemeral: true });
                            }
                            amount = val;
                            
                            // Step 4: Confirmation
                            const confirmBtn = new ButtonBuilder().setCustomId('purge_confirm').setLabel('Confirmer').setStyle(ButtonStyle.Success).setEmoji('✅');
                            const cancelBtn = new ButtonBuilder().setCustomId('purge_cancel').setLabel('Annuler').setStyle(ButtonStyle.Danger).setEmoji('❌');
                            const row4 = new ActionRowBuilder().addComponents(confirmBtn, cancelBtn);

                            await submitted.update({
                                content: `### Step 4: Confirmation\nSupprimer **${amount}** messages de type \`${selectedType}\` dans <#${selectedChannelId}> ?`,
                                components: [row4]
                            });
                        }
                    } else {
                        amount = parseInt(i.customId.split('_')[1]);
                        
                        // Step 4: Confirmation
                        const confirmBtn = new ButtonBuilder().setCustomId('purge_confirm').setLabel('Confirmer').setStyle(ButtonStyle.Success).setEmoji('✅');
                        const cancelBtn = new ButtonBuilder().setCustomId('purge_cancel').setLabel('Annuler').setStyle(ButtonStyle.Danger).setEmoji('❌');
                        const row4 = new ActionRowBuilder().addComponents(confirmBtn, cancelBtn);

                        await i.update({
                            content: `### Step 4: Confirmation\nSupprimer **${amount}** messages de type \`${selectedType}\` dans <#${selectedChannelId}> ?`,
                            components: [row4]
                        });
                    }
                } else if (i.customId === 'purge_confirm') {
                    await i.update({ content: '🧹 Purge en cours...', components: [] });
                    
                    const channel = await i.guild.channels.fetch(selectedChannelId);
                    let deletedCount = 0;
                    let lastId = null;
                    const urlRegex = /(https?:\/\/[^\s]+)/g;

                    while (deletedCount < amount) {
                        const fetchLimit = Math.min(100, amount - deletedCount + 50); // Fetch a bit more to filter
                        const options = { limit: 100 };
                        if (lastId) options.before = lastId;

                        const messages = await channel.messages.fetch(options);
                        if (messages.size === 0) break;

                        lastId = messages.lastKey();

                        let toDeleteCollection = messages.filter(m => {
                            if (selectedType === 'all') return true;
                            if (selectedType === 'bots') return m.author.bot;
                            if (selectedType === 'images') return m.attachments.some(a => a.contentType?.startsWith('image/'));
                            if (selectedType === 'links') return urlRegex.test(m.content);
                            if (selectedType === 'text') return m.attachments.size === 0 && !urlRegex.test(m.content);
                            return false;
                        });

                        // Limit to what's left to delete
                        const remaining = amount - deletedCount;
                        const toDeleteArray = toDeleteCollection.first(remaining);

                        if (toDeleteArray.length === 0) continue;

                        const now = Date.now();
                        const fourteenDaysAgo = now - 14 * 24 * 60 * 60 * 1000;

                        const { young, old } = toDeleteArray.reduce((acc, msg) => {
                            if (msg.createdTimestamp > fourteenDaysAgo) acc.young.push(msg);
                            else acc.old.push(msg);
                            return acc;
                        }, { young: [], old: [] });

                        if (young.length > 0) {
                            const deleted = await channel.bulkDelete(young, true);
                            deletedCount += deleted.size;
                        }

                        for (const msg of old) {
                            try {
                                await msg.delete();
                                deletedCount++;
                            } catch (e) {
                                console.error('Failed to delete old message:', e);
                            }
                            if (deletedCount >= amount) break;
                        }

                        if (messages.size < 100 && deletedCount < amount) break;
                    }

                    await i.editReply({ content: `🧹 **${deletedCount}** messages supprimés dans <#${selectedChannelId}>`, components: [] });
                    generalCollector.stop();
                } else if (i.customId === 'purge_cancel') {
                    await i.update({ content: '❌ Purge annulée.', components: [] });
                    generalCollector.stop();
                }
            } catch (error) {
                console.error('Error in purge collector:', error);
                await i.followUp({ content: 'Une erreur est survenue lors de la purge.', ephemeral: true }).catch(() => {});
            }
        });

        generalCollector.on('end', async (collected, reason) => {
            if (reason === 'time') {
                await interaction.editReply({ content: '⌛ Session expirée.', components: [] }).catch(() => {});
            }
        });
    },
};
