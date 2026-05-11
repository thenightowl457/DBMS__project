// server/src/routes/admin.ts
import { Router } from 'express';
import { getDashboardStats, getRevenueTrend } from '../controllers/admin';

const router = Router();

router.get('/dashboard', getDashboardStats);
router.get('/revenue-trend', getRevenueTrend);

export default router;
