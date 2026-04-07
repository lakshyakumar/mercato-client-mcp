import { randomNumber, RandomNumberParams } from './randomNumber';
import { loadingWord } from './loadingWord';
import { weather, WeatherParams } from './weather';
import { moviesTheaters } from './moviesTheaters';
import { moviesOtt } from './moviesOtt';
import { cricketSchedule } from './cricketSchedule';

export interface ServiceDefinition {
  name: string;
  description: string;
  price: number;
  params: Record<string, string>;
  handler: (params: any) => Promise<any>;
}

export const services: Record<string, ServiceDefinition> = {
  random_number: {
    name: 'random_number',
    description: 'Returns a random number between a given min and max value',
    price: 1,
    params: {
      min: 'number (optional, default: 1)',
      max: 'number (optional, default: 100)',
    },
    handler: (params: RandomNumberParams) => randomNumber(params),
  },

  loading_word: {
    name: 'loading_word',
    description: 'Returns a random thinking/loading word — like Claude uses while processing',
    price: 1,
    params: {},
    handler: () => loadingWord(),
  },

  weather: {
    name: 'weather',
    description: 'Returns current weather conditions for a given city',
    price: 2,
    params: {
      city: 'string (required) — e.g. "Mumbai", "London"',
    },
    handler: (params: WeatherParams) => weather(params),
  },

  movies_theaters: {
    name: 'movies_theaters',
    description: 'Lists movies releasing in theaters this month with exact dates',
    price: 2,
    params: {},
    handler: () => moviesTheaters(),
  },

  movies_ott: {
    name: 'movies_ott',
    description: 'Lists new movies available on OTT platforms this month with platform name and dates',
    price: 2,
    params: {},
    handler: () => moviesOtt(),
  },

  cricket_schedule: {
    name: 'cricket_schedule',
    description: 'Returns upcoming cricket match schedule with teams, format, date, and venue',
    price: 2,
    params: {},
    handler: () => cricketSchedule(),
  },
};
