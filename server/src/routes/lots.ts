// server/src/routes/lots.ts
import { Router } from 'express';
import { getLots, getSlotsByLot } from '../controllers/lots';

const router = Router();

router.get('/', getLots);
router.get('/:id/slots', getSlotsByLot);

export default router;
