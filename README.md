# Discord Moderation Bot

A powerful Discord.js v14 moderation bot with slash commands, gallery protection, and utility features.

## Features

- **Gallery Channel Guard**: Automatically deletes messages without attachments or URLs in a specified channel.
- **Moderation Commands**:
  - `/kick`: Kick a member with a reason.
  - `/ban`: Ban a member with a reason.
  - `/mute`: Timeout a member for a specific duration.
  - `/clear`: Bulk delete messages.
- **Fun & Utility Commands**:
  - `/meme`: Fetch a random meme from Reddit.
  - `/météo`: Get current weather for a city.
  - `/translate`: Translate text using DeepL.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16.11.0 or higher)
- A Discord Bot Token (from [Discord Developer Portal](https://discord.com/developers/applications))
- OpenWeatherMap API Key (optional, for `/météo`)
- DeepL API Key (optional, for `/translate`)

## Setup

1. Clone the repository and navigate to the project folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Rename `.env` (or create it) and fill in your credentials:
   ```env
   BOT_TOKEN=your_bot_token
   CLIENT_ID=your_client_id
   GALLERY_CHANNEL_ID=your_gallery_channel_id
   GEMINI_API_KEY=your_gemini_api_key
   OPENWEATHER_API_KEY=your_openweather_api_key
   DEEPL_API_KEY=your_deepl_api_key
   ```
4. Register slash commands:
   ```bash
   node deploy-commands.js
   ```
5. Start the bot:
   ```bash
   node src/index.js
   ```

## Project Structure

- `src/index.js`: Entry point.
- `src/commands/`: Command definitions organized by category.
- `src/events/`: Event listeners (e.g., `ready`, `interactionCreate`, `messageCreate`).
- `src/handlers/`: Logic for loading commands and events.
- `deploy-commands.js`: Script to register slash commands globally.

## License

ISC
