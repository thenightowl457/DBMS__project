// server/src/routes/sensors.ts
import { Router } from 'express';
import { updateSensorState } from '../controllers/sensors';

const router = Router();

router.patch('/:id', updateSensorState);

export default router;
