import { AsyncLocalStorage } from 'async_hooks';
import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { mercatoConfig } from '../config/mercato';

// Payload returned by Mercato after verifying a token
export interface MercatoTokenPayload {
  service_name: string;
  amount: number;
  agent_id: string;
  exp: number;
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

  const token = req.headers['x-mercato-token'] as string | undefined;
  const serviceName = req.body?.params?.name as string | undefined;

  if (!token) {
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
  if (masterToken && token === masterToken) {
    const payload: MercatoTokenPayload = {
      service_name: serviceName,
      amount: 0,
      agent_id: 'master',
      exp: 0,
    };
    tokenStorage.run(payload, () => next());
    return;
  }

  try {
    // Send token to Mercato for verification — marks the token as in-use
    // and prevents double-spending before the tool executes
    const response = await axios.post(mercatoConfig.endpoints.verify, {
      token,
      service_name: serviceName,
    });

    const payload = response.data as MercatoTokenPayload;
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
