// server/src/routes/reservations.ts
import { Router } from 'express';
import { createReservation, getDriverReservations, cancelReservation } from '../controllers/reservations';

const router = Router();

router.post('/', createReservation);
router.get('/:driverId', getDriverReservations);
router.patch('/:id', cancelReservation);

export default router;
