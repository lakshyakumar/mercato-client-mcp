import { AsyncLocalStorage } from 'async_hooks';
import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { mercatoConfig } from '../config/mercato';

// Shape of the signed token returned by Mercato after authorization
export interface SignedToken {
  Data: {
    From: string;
    To: string;
    Amount: number;
    Nonce: number;
  };
  Signature: string;
}

// Stored after a successful /api/v1/payments/authorize — used for settlement
export interface MercatoTokenPayload {
  card_id: string;
  amount: number;
  nonce: string;
  token: SignedToken;
}

// Passes token payload through async context into MCP tool handlers
export const tokenStorage = new AsyncLocalStorage<MercatoTokenPayload>();

declare global {
  namespace Express {
    interface Request {
      tokenPayload?: MercatoTokenPayload;
    }
  }
}

export async function verifyPayment(req: Request, res: Response, next: NextFunction) {
  // MCP sends all calls as POST JSON-RPC — only tools/call requires payment
  const method = req.body?.method as string | undefined;
  if (method !== 'tools/call') {
    next();
    return;
  }

  const rawToken = req.headers['x-mercato-token'] as string | undefined;
  const serviceName = req.body?.params?.name as string | undefined;

  if (!rawToken) {
    res.status(402).json({ error: 'Missing x-mercato-token header' });
    return;
  }

  if (!serviceName) {
    res.status(400).json({ error: 'Missing tool name in request' });
    return;
  }

  // FOR TESTING ONLY — bypasses Mercato verification entirely.
  // Set MASTER_TOKEN in .env and pass it as x-mercato-token to skip all payment checks.
  // Never use this in production.
  const masterToken = process.env.MASTER_TOKEN;
  if (masterToken && rawToken === masterToken) {
    const payload: MercatoTokenPayload = {
      card_id: 'master',
      amount: 0,
      nonce: '',
      token: { Data: { From: '', To: '', Amount: 0, Nonce: 0 }, Signature: '' },
    };
    tokenStorage.run(payload, () => next());
    return;
  }

  // The x-mercato-token header carries the JSON-encoded authorize request body
  // (card_id, payload, nonce, timestamp, signature, mcp_id, amount)
  let authorizeBody: Record<string, unknown>;
  try {
    authorizeBody = JSON.parse(rawToken);
  } catch {
    res.status(402).json({ error: 'Invalid token format — expected JSON' });
    return;
  }

  try {
    // Forward the token fields to Mercato for verification and credit reservation
    const response = await axios.post(mercatoConfig.endpoints.verify, authorizeBody);

    const { token } = response.data as { status: string; token: SignedToken };
    const payload: MercatoTokenPayload = {
      card_id: authorizeBody.card_id as string,
      amount: authorizeBody.amount as number,
      nonce: authorizeBody.nonce as string,
      token,
    };
    tokenStorage.run(payload, () => next());
  } catch (err: any) {
    const status = err.response?.status;

    if (status === 401 || status === 403) {
      res.status(402).json({ error: 'Invalid or expired token' });
      return;
    }

    if (status === 409) {
      res.status(402).json({ error: 'Token already used' });
      return;
    }

    res.status(502).json({ error: 'Unable to verify token with Mercato' });
  }
}
