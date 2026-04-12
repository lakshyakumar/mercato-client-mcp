const base = process.env.MERCATO_BASE_URL;

if (!base) {
  throw new Error('MERCATO_BASE_URL is not set in environment');
}

export const mercatoConfig = {
  baseUrl: base,
  endpoints: {
    verify: `${base}/payments/verify`,
    settle: `${base}/payments/settle`,
  },
};
