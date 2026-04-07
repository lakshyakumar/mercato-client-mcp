import { Router, Request, Response } from 'express';
import { services } from '../services';

const router = Router();

router.get('/manifest', (_req: Request, res: Response) => {
  const manifest = Object.values(services).map((service) => ({
    name: service.name,
    description: service.description,
    price: service.price,
    currency: 'mercato_credits',
    params: service.params,
  }));

  res.json({ services: manifest });
});

export default router;
