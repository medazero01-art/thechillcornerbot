require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const path = require('node:path');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
    ],
});

// Load handlers
require('./handlers/commandHandler')(client);
require('./handlers/eventHandler')(client);

client.login(process.env.BOT_TOKEN).catch(error => {
    console.error('Failed to login to Discord:', error);
});
