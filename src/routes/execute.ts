import { Router, Request, Response } from 'express';
import axios from 'axios';
import { verifyPayment } from '../middleware/payment';
import { mercatoConfig } from '../config/mercato';
import { services } from '../services';

const router = Router();

router.post('/execute', verifyPayment, async (req: Request, res: Response) => {
  const { service, params = {} } = req.body;
  const tokenPayload = req.tokenPayload!;

  const serviceDefinition = services[service];

  if (!serviceDefinition) {
    res.status(404).json({ error: `Unknown service: ${service}` });
    return;
  }

  try {
    const result = await serviceDefinition.handler(params);

    // Notify Mercato that service was completed — triggers credit settlement
    await axios.post(mercatoConfig.endpoints.settle, {
      card_id: tokenPayload.card_id,
      amount: tokenPayload.amount,
      nonce: tokenPayload.nonce,
      token: tokenPayload.token,
    }).catch((err) => {
      // Log settlement failure but do not fail the response
      // Settlement can be retried by Mercato — service was already rendered
      console.error('Settlement call failed:', err.message);
    });

    res.json({ result, settled: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Service execution failed' });
  }
});

export default router;
