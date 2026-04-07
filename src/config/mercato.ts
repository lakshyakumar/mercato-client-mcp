const base = process.env.MERCATO_BASE_URL;

if (!base) {
  throw new Error('MERCATO_BASE_URL is not set in environment');
}

export const mercatoConfig = {
  baseUrl: base,
  endpoints: {
    // Not yet available — will be provided by Mercato team
    verify: `${base}/TODO/verify`,
    settle: `${base}/TODO/settle`,
  },
};
