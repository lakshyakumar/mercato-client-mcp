import axios from 'axios';

export async function moviesOtt() {
  const apiKey = process.env.TMDB_API_KEY;

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const firstDay = `${year}-${month}-01`;
  const lastDay = new Date(year, now.getMonth() + 1, 0);
  const lastDayStr = `${year}-${month}-${String(lastDay.getDate()).padStart(2, '0')}`;

  if (!apiKey) {
    // Stub response when API key is not configured
    return {
      month: `${year}-${month}`,
      movies: [
        { title: 'Silent Harbor', platform: 'Netflix', available_from: `${year}-${month}-01`, genres: ['Mystery'] },
        { title: 'Broken Seasons', platform: 'Prime Video', available_from: `${year}-${month}-08`, genres: ['Drama', 'Romance'] },
        { title: 'Iron Circuit', platform: 'Disney+', available_from: `${year}-${month}-15`, genres: ['Action', 'Sci-Fi'] },
        { title: 'Paper Walls', platform: 'Apple TV+', available_from: `${year}-${month}-22`, genres: ['Thriller'] },
      ],
      note: 'Stub response — set TMDB_API_KEY in .env for live data',
    };
  }

  const response = await axios.get('https://api.themoviedb.org/3/discover/movie', {
    params: {
      api_key: apiKey,
      'release_date.gte': firstDay,
      'release_date.lte': lastDayStr,
      with_release_type: '4|5|6', // Digital/streaming releases
      sort_by: 'release_date.asc',
    },
  });

  const movies = response.data.results.map((m: any) => ({
    title: m.title,
    available_from: m.release_date,
    overview: m.overview,
    rating: m.vote_average,
  }));

  return { month: `${year}-${month}`, movies };
}
