import axios from 'axios';

export async function cricketSchedule() {
  const apiKey = process.env.CRICKET_API_KEY;

  if (!apiKey) {
    // Stub response when API key is not configured
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');

    return {
      matches: [
        {
          teams: 'India vs Australia',
          format: 'T20',
          date: `${year}-${month}-10`,
          time: '14:00 IST',
          venue: 'Wankhede Stadium, Mumbai',
          series: 'India vs Australia T20 Series',
        },
        {
          teams: 'England vs Pakistan',
          format: 'ODI',
          date: `${year}-${month}-15`,
          time: '10:30 GMT',
          venue: "Lord's Cricket Ground, London",
          series: 'ICC Champions Trophy',
        },
        {
          teams: 'New Zealand vs South Africa',
          format: 'Test',
          date: `${year}-${month}-20`,
          time: '04:00 IST',
          venue: 'Eden Park, Auckland',
          series: 'NZ vs SA Test Series',
        },
      ],
      note: 'Stub response — set CRICKET_API_KEY in .env for live data',
    };
  }

  // Cricbuzz-compatible API — swap endpoint to match your chosen provider
  const response = await axios.get('https://api.cricapi.com/v1/matches', {
    params: {
      apikey: apiKey,
      offset: 0,
    },
  });

  const matches = response.data.data
    .filter((m: any) => m.matchType)
    .map((m: any) => ({
      teams: `${m.teams[0]} vs ${m.teams[1]}`,
      format: m.matchType.toUpperCase(),
      date: m.date,
      venue: m.venue,
      status: m.status,
    }));

  return { matches };
}
