// server/src/routes/vehicles.ts
import { Router } from 'express';
import { getDriverVehicles, createVehicle } from '../controllers/vehicles';

const router = Router();

router.get('/:driverId', getDriverVehicles);
router.post('/', createVehicle);

export default router;
