import axios from 'axios';

export async function moviesTheaters() {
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
        { title: 'Galactic Horizon', release_date: `${year}-${month}-05`, genres: ['Sci-Fi', 'Action'] },
        { title: 'The Last Verdict', release_date: `${year}-${month}-12`, genres: ['Thriller', 'Drama'] },
        { title: 'Echoes of Tomorrow', release_date: `${year}-${month}-19`, genres: ['Drama'] },
        { title: 'Neon Wolves', release_date: `${year}-${month}-26`, genres: ['Action', 'Crime'] },
      ],
      note: 'Stub response — set TMDB_API_KEY in .env for live data',
    };
  }

  const response = await axios.get('https://api.themoviedb.org/3/discover/movie', {
    params: {
      api_key: apiKey,
      'release_date.gte': firstDay,
      'release_date.lte': lastDayStr,
      'release_type': 3, // Theatrical release
      sort_by: 'release_date.asc',
      region: 'US',
    },
  });

  const movies = response.data.results.map((m: any) => ({
    title: m.title,
    release_date: m.release_date,
    overview: m.overview,
    rating: m.vote_average,
  }));

  return { month: `${year}-${month}`, movies };
}
