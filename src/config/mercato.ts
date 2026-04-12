const base = process.env.MERCATO_BASE_URL;

if (!base) {
  throw new Error('MERCATO_BASE_URL is not set in environment');
}

export const mercatoConfig = {
  baseUrl: base,
  endpoints: {
    verify: `${base}/api/v1/payments/authorize`,
    settle: `${base}/api/v1/payments/settle`,
  },
};
