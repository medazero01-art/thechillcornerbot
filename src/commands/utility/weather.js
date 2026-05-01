const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('météo')
        .setDescription('Fetches weather information for a city.')
        .addStringOption(option => 
            option.setName('city')
                .setDescription('The city to get weather for')
                .setRequired(true)),
    async execute(interaction) {
        const city = interaction.options.getString('city');
        const apiKey = process.env.OPENWEATHER_API_KEY;

        if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY_HERE') {
            return interaction.reply({ content: 'OpenWeatherMap API key is not configured.', ephemeral: true });
        }

        await interaction.deferReply();

        try {
            const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`);
            const data = response.data;

            const embed = new EmbedBuilder()
                .setColor('#0099FF')
                .setTitle(`Weather in ${data.name}, ${data.sys.country}`)
                .setThumbnail(`http://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`)
                .addFields(
                    { name: 'Temperature', value: `${data.main.temp}°C`, inline: true },
                    { name: 'Feels Like', value: `${data.main.feels_like}°C`, inline: true },
                    { name: 'Condition', value: data.weather[0].description, inline: true },
                    { name: 'Humidity', value: `${data.main.humidity}%`, inline: true },
                    { name: 'Wind', value: `${data.wind.speed} m/s`, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error('Error fetching weather:', error);
            if (error.response && error.response.status === 404) {
                await interaction.editReply('City not found. Please check the name and try again.');
            } else {
                await interaction.editReply('An error occurred while fetching weather data.');
            }
        }
    },
};
