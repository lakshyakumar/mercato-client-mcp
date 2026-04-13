import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import axios from 'axios';
import { tokenStorage } from '../middleware/payment';
import { mercatoConfig } from '../config/mercato';
import { randomNumber } from '../services/randomNumber';
import { loadingWord } from '../services/loadingWord';
import { weather } from '../services/weather';
import { moviesTheaters } from '../services/moviesTheaters';
import { moviesOtt } from '../services/moviesOtt';
import { cricketSchedule } from '../services/cricketSchedule';

export function createServer() {
  const server = new McpServer({
    name: 'mercato-client-mcp',
    version: '1.0.0',
  });

  async function settle(serviceName: string) {
    const tokenPayload = tokenStorage.getStore();
    if (!tokenPayload || tokenPayload.agent_id === 'master') return;

    await axios.post(mercatoConfig.endpoints.settle, {
      service_name: serviceName,
      agent_id: tokenPayload.agent_id,
      amount: tokenPayload.amount,
    }).catch((err) => {
      console.error('Settlement call failed:', err.message);
    });
  }

  function toText(data: unknown) {
    return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
  }

  // ─── Tools ──────────────────────────────────────────────────────────────────

  server.tool(
    'random_number',
    'Returns a random number between a given min and max value. Costs 1 credit.',
    {
      min: z.number().optional().describe('Lower bound (default: 1)'),
      max: z.number().optional().describe('Upper bound (default: 100)'),
    },
    async ({ min, max }) => {
      const result = await randomNumber({ min, max });
      await settle('random_number');
      return toText(result);
    }
  );

  server.tool(
    'loading_word',
    'Returns a random thinking/loading word — like Claude uses while processing. Costs 1 credit.',
    {},
    async () => {
      const result = await loadingWord();
      await settle('loading_word');
      return toText(result);
    }
  );

  server.tool(
    'weather',
    'Returns current weather conditions for a given city. Costs 2 credits.',
    {
      city: z.string().describe('City name — e.g. "Mumbai", "London"'),
    },
    async ({ city }) => {
      const result = await weather({ city });
      await settle('weather');
      return toText(result);
    }
  );

  server.tool(
    'movies_theaters',
    'Lists movies releasing in theaters this month with exact dates. Costs 2 credits.',
    {},
    async () => {
      const result = await moviesTheaters();
      await settle('movies_theaters');
      return toText(result);
    }
  );

  server.tool(
    'movies_ott',
    'Lists new movies available on OTT platforms this month with platform name and dates. Costs 2 credits.',
    {},
    async () => {
      const result = await moviesOtt();
      await settle('movies_ott');
      return toText(result);
    }
  );

  server.tool(
    'cricket_schedule',
    'Returns upcoming cricket match schedule with teams, format, date, and venue. Costs 2 credits.',
    {},
    async () => {
      const result = await cricketSchedule();
      await settle('cricket_schedule');
      return toText(result);
    }
  );

  return server;
}
