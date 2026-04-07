import axios from 'axios';

export interface WeatherParams {
  city: string;
}

export async function weather(params: WeatherParams) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    // Stub response when API key is not configured
    return {
      city: params.city,
      temperature_c: 28,
      feels_like_c: 31,
      condition: 'Partly Cloudy',
      humidity_percent: 72,
      wind_kph: 14,
      note: 'Stub response — set OPENWEATHER_API_KEY in .env for live data',
    };
  }

  const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
    params: {
      q: params.city,
      appid: apiKey,
      units: 'metric',
    },
  });

  const data = response.data;

  return {
    city: data.name,
    temperature_c: data.main.temp,
    feels_like_c: data.main.feels_like,
    condition: data.weather[0].description,
    humidity_percent: data.main.humidity,
    wind_kph: Math.round(data.wind.speed * 3.6),
  };
}
