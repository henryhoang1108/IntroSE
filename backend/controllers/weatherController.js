const axios = require('axios');

const weatherController = (pool) => {
  const getWeather = async (req, res) => {
    const { city } = req.query;

    if (!city) {
      return res.status(400).json({ error: 'city required' });
    }

    try {
      const geoResponse = await axios.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );

      if (!geoResponse.data.results || geoResponse.data.results.length === 0) {
        return res.status(404).json({ error: 'City not found' });
      }

      const { latitude, longitude, name, country } = geoResponse.data.results[0];

      const weatherResponse = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl&timezone=auto`
      );

      const current = weatherResponse.data.current;

      // Map weather code to description
      const weatherDescriptions = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Foggy',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        71: 'Slight snow',
        73: 'Moderate snow',
        75: 'Heavy snow',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail',
      };

      const data = {
        city: name,
        country: country,
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        description: weatherDescriptions[current.weather_code] || current.weather || 'Unknown',
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        pressure: current.pressure_msl,
      };

      res.json(data);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch weather' });
    }
  };

  return { getWeather };
};

module.exports = weatherController;